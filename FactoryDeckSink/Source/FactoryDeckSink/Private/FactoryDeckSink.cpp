#include "CoreMinimal.h"
#include "Modules/ModuleManager.h"
#include "Engine/World.h"
#include "Containers/Ticker.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "HAL/FileManager.h"
#include "Serialization/JsonSerializer.h"
#include "Resources/FGItemDescriptor.h"
#include "FGResourceSinkSubsystem.h"
#include "Patching/NativeHookManager.h"

class FFactoryDeckSinkModule final : public IModuleInterface {
#if !WITH_EDITOR
    struct FSample { double End; TMap<FName,int32> Counts; };
    FCriticalSection Guard;
    AFGResourceSinkSubsystem* Active = nullptr;
    TWeakObjectPtr<AFGResourceSinkSubsystem> Previous;
    TMap<FName,int32> Pending;
    TArray<FSample> Samples;
    FDelegateHandle Hook;
    FTSTicker::FDelegateHandle Timer;
    FString Path;
    double Start = 0;
    bool Tick(float) {
        UWorld* World = GWorld;
        auto* Sink = World && World->IsGameWorld() && World->GetNetMode()!=NM_Client
            ? AFGResourceSinkSubsystem::Get(World) : nullptr;
        const double Now = World ? World->GetTimeSeconds() : 0;
        if(!IsValid(Sink) || !Previous.IsValid() || Previous.Get()!=Sink || Now<Start) {
            FScopeLock Lock(&Guard);
            Active = IsValid(Sink) ? Sink : nullptr;
            Previous = Active;
            Pending.Reset();
            Samples.Reset();
            Start = Now;
            return true;
        }
        if(!Samples.IsEmpty() && Now<=Samples.Last().End) return true;
        FSample& S = Samples.AddDefaulted_GetRef();
        S.End = Now;
        {
            FScopeLock Lock(&Guard);
            Swap(S.Counts, Pending);
        }
        while(Samples.Num()>1 && Samples[0].End<=Now-60.0) {
            Start = Samples[0].End;
            Samples.RemoveAt(0);
        }
        if(Now<=Start) return true;
        TMap<FName,int32> Total;
        for(const auto& Sample : Samples)
            for(const auto& Pair : Sample.Counts) Total.FindOrAdd(Pair.Key)+=Pair.Value;
        auto Root = MakeShared<FJsonObject>();
        auto Counts = MakeShared<FJsonObject>();
        for(const auto& Pair : Total) Counts->SetNumberField(Pair.Key.ToString(),Pair.Value);
        Root->SetObjectField(TEXT("counts"), Counts);
        Root->SetNumberField(TEXT("seconds"), Now-Start);
        Root->SetNumberField(TEXT("version"), 1);
        FString Json;
        auto Writer = TJsonWriterFactory<>::Create(&Json);
        const FString Temp = Path + TEXT(".tmp");
        if(FJsonSerializer::Serialize(Root,Writer) &&
           FFileHelper::SaveStringToFile(Json,*Temp,FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM))
            IFileManager::Get().Move(*Path,*Temp,true,false,false,true);
        return true;
    }
public:
    void StartupModule() override {
        Path = FPaths::ProjectSavedDir()/TEXT("FactoryDeckSink.json");
        Hook = SUBSCRIBE_METHOD_AFTER(AFGResourceSinkSubsystem::AddPoints_ThreadSafe,
            [this](const bool& Accepted, AFGResourceSinkSubsystem* Owner, TSubclassOf<UFGItemDescriptor> Item) {
                if(!Accepted || !Item) return;
                FScopeLock Lock(&Guard);
                if(Active==Owner) ++Pending.FindOrAdd(Item->GetFName());
            });
        Timer = FTSTicker::GetCoreTicker().AddTicker(FTickerDelegate::CreateRaw(this,&FFactoryDeckSinkModule::Tick),1.0f);
    }
    void ShutdownModule() override {
        FTSTicker::GetCoreTicker().RemoveTicker(Timer);
        if(Hook.IsValid()) UNSUBSCRIBE_METHOD(AFGResourceSinkSubsystem::AddPoints_ThreadSafe,Hook);
    }
#endif
};
IMPLEMENT_MODULE(FFactoryDeckSinkModule, FactoryDeckSink)
