using UnrealBuildTool;
public class FactoryDeckSink : ModuleRules {
 public FactoryDeckSink(ReadOnlyTargetRules Target) : base(Target) {
  PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
  PrivateDependencyModuleNames.AddRange(new[] {"Core","CoreUObject","Engine","FactoryGame","SML","Json"});
 }
}
