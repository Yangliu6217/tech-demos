"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  API_PRESETS,
  type ApiSettings,
} from "@/lib/settings";

type SettingsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: ApiSettings;
  onChange: (settings: ApiSettings) => void;
  onSave: () => void;
};

export function SettingsDialog({
  open,
  onOpenChange,
  settings,
  onChange,
  onSave,
}: SettingsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="settings-dialog">
        <DialogHeader>
          <DialogTitle>模型接口设置</DialogTitle>
          <DialogDescription>
            仅保存在本机浏览器 localStorage，不会写入仓库或服务器磁盘。不填 Key 时使用本地导演模式。
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(API_PRESETS) as ApiSettings["preset"][]).map((preset) => (
              <Button
                key={preset}
                type="button"
                size="sm"
                variant={settings.preset === preset ? "default" : "outline"}
                data-testid={`preset-${preset}`}
                onClick={() => {
                  const next = API_PRESETS[preset];
                  onChange({
                    ...settings,
                    preset,
                    baseUrl: preset === "custom" ? settings.baseUrl : next.baseUrl,
                    model: preset === "custom" ? settings.model : next.model,
                  });
                }}
              >
                {API_PRESETS[preset].label}
              </Button>
            ))}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="base-url">Base URL</Label>
            <Input
              id="base-url"
              data-testid="settings-base-url"
              value={settings.baseUrl}
              onChange={(event) => onChange({ ...settings, preset: "custom", baseUrl: event.target.value })}
              placeholder="https://api.openai.com/v1"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="api-key">API Key</Label>
            <Input
              id="api-key"
              data-testid="settings-api-key"
              type="password"
              value={settings.apiKey}
              onChange={(event) => onChange({ ...settings, apiKey: event.target.value })}
              placeholder="sk-..."
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="model">Model</Label>
            <Input
              id="model"
              data-testid="settings-model"
              value={settings.model}
              onChange={(event) => onChange({ ...settings, model: event.target.value })}
              placeholder="gpt-4o-mini"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" data-testid="settings-save" onClick={onSave}>
            保存设置
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
