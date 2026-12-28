import type { ControlId } from "@/lib/catalog";

type SakugaElement = HTMLElement & {
  impact?: () => void;
  done?: (hold?: number) => void;
  flip?: () => void;
  reset?: () => void;
  simulateCharge?: () => void;
  simulateFiveStar?: () => void;
  go?: (index: number, quiet?: boolean) => void;
  select?: (index: number) => void;
  rate?: (value: number, withFx?: boolean) => void;
  checked?: boolean;
  value?: string | number;
  selected?: number;
};

declare global {
  interface Window {
    SakugaFX?: {
      version: number;
      paused: boolean;
      tune: {
        fxScale: number;
        stiffness: number;
        onTwos: boolean;
        sfxSize: number;
        accent: string;
        theme: string;
      };
      applyTune: () => void;
      calm: boolean;
    };
  }

  namespace React {
    namespace JSX {
      interface IntrinsicElements {
        "sakuga-button": React.DetailedHTMLProps<
          React.HTMLAttributes<SakugaElement>,
          SakugaElement
        > & { variant?: string };
        "sakuga-toggle": React.DetailedHTMLProps<
          React.HTMLAttributes<SakugaElement>,
          SakugaElement
        > & { label?: string; checked?: boolean };
        "sakuga-slider": React.DetailedHTMLProps<
          React.HTMLAttributes<SakugaElement>,
          SakugaElement
        > & { value?: string | number; label?: string; unit?: string };
        "sakuga-checkbox": React.DetailedHTMLProps<
          React.HTMLAttributes<SakugaElement>,
          SakugaElement
        >;
        "sakuga-tabs": React.DetailedHTMLProps<
          React.HTMLAttributes<SakugaElement>,
          SakugaElement
        > & { label?: string; selected?: number | string };
        "sakuga-hold-button": React.DetailedHTMLProps<
          React.HTMLAttributes<SakugaElement>,
          SakugaElement
        > & { label?: string; "done-label"?: string };
        "sakuga-star-rating": React.DetailedHTMLProps<
          React.HTMLAttributes<SakugaElement>,
          SakugaElement
        > & { value?: string | number };
        "sakuga-segmented": React.DetailedHTMLProps<
          React.HTMLAttributes<SakugaElement>,
          SakugaElement
        > & { options?: string; value?: string };
      }
    }
  }
}

export type { ControlId, SakugaElement };
