"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { downloadText } from "@/lib/export/download";
import { buildDirectorPrompt, buildExportBundle, buildStyleMarkdown } from "@/lib/export/style-md";
import type { Film } from "@/lib/storyboard/types";
import { toast } from "sonner";

type ExportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  film: Film;
};

export function ExportDialog({ open, onOpenChange, film }: ExportDialogProps) {
  const styleMd = buildStyleMarkdown(film);
  const prompt = buildDirectorPrompt(film);

  async function copy(text: string, label: string) {
    await navigator.clipboard.writeText(text);
    toast.success(`已复制${label}`);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-hidden sm:max-w-2xl" data-testid="export-dialog">
        <DialogHeader>
          <DialogTitle>导出 STYLE.md 与导演 Prompt</DialogTitle>
          <DialogDescription>根据当前风格与分镜实时生成，可复制或下载 Markdown。</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="style">
          <TabsList>
            <TabsTrigger value="style">STYLE.md</TabsTrigger>
            <TabsTrigger value="prompt">导演 Prompt</TabsTrigger>
          </TabsList>
          <TabsContent value="style">
            <pre
              data-testid="style-md-preview"
              className="mt-3 max-h-[46vh] overflow-auto rounded-lg bg-muted/40 p-3 text-xs leading-6 whitespace-pre-wrap"
            >
              {styleMd}
            </pre>
            <div className="mt-3 flex gap-2">
              <Button type="button" size="sm" onClick={() => copy(styleMd, " STYLE.md")}>
                复制 STYLE.md
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                data-testid="download-style-md"
                onClick={() => downloadText(buildExportBundle(film), `${film.title || "lemo"}-STYLE.md`)}
              >
                下载 .md
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="prompt">
            <pre className="mt-3 max-h-[46vh] overflow-auto rounded-lg bg-muted/40 p-3 text-xs leading-6 whitespace-pre-wrap">
              {prompt}
            </pre>
            <div className="mt-3 flex gap-2">
              <Button type="button" size="sm" onClick={() => copy(prompt, "导演 Prompt")}>
                复制 Prompt
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
