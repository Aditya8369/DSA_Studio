import { useTheme, getThemePreset } from "@/lib/theme";

export function ThemeBackground() {
  const { mode, preset, isArtworkEnabled, isPreferenceRestored } = useTheme();
  const artwork =
    isPreferenceRestored && isArtworkEnabled ? getThemePreset(preset).background : undefined;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[var(--canvas)] select-none"
    >
      {artwork && (
        <div key={preset} className="absolute inset-0">
          {(["light", "dark"] as const).map((variant) => (
            <div
              key={variant}
              className={
                "absolute inset-0 bg-cover bg-center bg-no-repeat motion-safe:transition-opacity motion-safe:duration-300 " +
                (variant === mode ? "opacity-100" : "opacity-0")
              }
              style={{ backgroundImage: `url(${artwork[variant]})` }}
            />
          ))}
          <div className="absolute inset-0 bg-white/10 dark:bg-black/25" />
        </div>
      )}
    </div>
  );
}
