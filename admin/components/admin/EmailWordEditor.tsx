'use client';

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type ReactNode } from 'react';
import {
  AlignCenter, AlignLeft, AlignRight, Bold, Download, Heading2, ImagePlus, Italic,
  Link2, List, ListOrdered, Minus, Plus, Redo2, RemoveFormatting, Save,
  Table2, Underline, Undo2,
} from 'lucide-react';
import { adminApi } from '@/lib/adminApi';
import { toast } from '@/store/useToast';

export type EmailRibbonTab = 'File' | 'Home' | 'Insert' | 'Design' | 'Layout' | 'Mailings' | 'Review' | 'View' | 'Help';

const RIBBON_TABS: EmailRibbonTab[] = [
  'File', 'Home', 'Insert', 'Design', 'Layout', 'Mailings', 'Review', 'View', 'Help',
];

interface EmailWordEditorProps {
  initialHtml: string;
  onChange: (html: string) => void;
  onSaveDraft: () => void;
  onDownloadHtml: () => void;
  ribbonContent: Partial<Record<EmailRibbonTab, ReactNode>>;
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}[character] || character));

const safeUrl = (value: string, allowMailto = false) => {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' || url.protocol === 'http:' || (allowMailto && url.protocol === 'mailto:')) {
      return url.href;
    }
  } catch {
    return null;
  }
  return null;
};

export default function EmailWordEditor({
  initialHtml,
  onChange,
  onSaveDraft,
  onDownloadHtml,
  ribbonContent,
}: EmailWordEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const draggedNodeRef = useRef<HTMLElement | null>(null);
  const onChangeRef = useRef(onChange);
  const [startingHtml] = useState(initialHtml);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [selectedImage, setSelectedImage] = useState<HTMLImageElement | null>(null);
  const [imageWidth, setImageWidth] = useState(100);
  const [activeRibbonTab, setActiveRibbonTab] = useState<EmailRibbonTab>('Home');
  const [spellCheck, setSpellCheck] = useState(true);
  const [wordCount, setWordCount] = useState(0);
  const [characterCount, setCharacterCount] = useState(0);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = startingHtml;
      updateCounts();
    }
  }, [startingHtml]);

  const updateCounts = () => {
    const editor = editorRef.current;
    if (!editor) return;
    const text = editor.innerText.trim();
    setWordCount(text ? text.split(/\s+/).length : 0);
    setCharacterCount(text.length);
  };

  const publishHtml = () => {
    if (!editorRef.current) return;
    onChangeRef.current(editorRef.current.innerHTML);
    updateCounts();
  };

  const runCommand = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    publishHtml();
  };

  const resizeImage = (width: number) => {
    const nextWidth = Math.max(10, Math.min(100, width));
    setImageWidth(nextWidth);
    if (!selectedImage?.isConnected || !editorRef.current?.contains(selectedImage)) {
      setSelectedImage(null);
      return;
    }

    selectedImage.style.width = `${nextWidth}%`;
    selectedImage.style.maxWidth = '100%';
    selectedImage.style.height = 'auto';
    publishHtml();
  };

  const selectImage = (image: HTMLImageElement) => {
    const inlineWidth = image.style.width;
    let width = inlineWidth.endsWith('%') ? Number.parseFloat(inlineWidth) : Number.NaN;
    if (!Number.isFinite(width)) {
      const containerWidth = image.parentElement?.getBoundingClientRect().width || editorRef.current?.clientWidth || 1;
      width = (image.getBoundingClientRect().width / containerWidth) * 100;
    }
    setSelectedImage(image);
    setImageWidth(Math.max(10, Math.min(100, Math.round(width) || 100)));
  };

  const alignImage = (alignment: 'left' | 'center' | 'right') => {
    if (!selectedImage?.isConnected) return;
    const parent = selectedImage.parentElement;
    if (parent?.tagName === 'P') parent.style.textAlign = alignment;
    selectedImage.style.display = 'block';
    selectedImage.style.float = 'none';
    selectedImage.style.margin = alignment === 'left'
      ? '0 auto 0 0'
      : alignment === 'right'
        ? '0 0 0 auto'
        : '0 auto';
    publishHtml();
  };

  const startImageDrag = (event: DragEvent<HTMLDivElement>) => {
    if (!(event.target instanceof HTMLImageElement)) return;
    const image = event.target;
    const paragraph = image.parentElement;
    draggedNodeRef.current = paragraph?.tagName === 'P'
      && paragraph.querySelectorAll('img').length === 1
      && !paragraph.textContent?.trim()
      ? paragraph
      : image;
    image.draggable = true;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', 'email-image');
  };

  const moveDraggedImage = (event: DragEvent<HTMLDivElement>) => {
    const movingNode = draggedNodeRef.current;
    const editor = editorRef.current;
    if (!movingNode || !editor) return;
    event.preventDefault();

    const target = document.elementFromPoint(event.clientX, event.clientY);
    const block = target?.closest('p,h1,h2,h3,h4,h5,h6,blockquote,ul,ol,table');
    if (block && block !== movingNode && !movingNode.contains(block) && editor.contains(block)) {
      const bounds = block.getBoundingClientRect();
      const insertAfter = event.clientY >= bounds.top + bounds.height / 2;
      block.parentNode?.insertBefore(movingNode, insertAfter ? block.nextSibling : block);
    } else if (target === editor) {
      editor.appendChild(movingNode);
    }

    const image = movingNode instanceof HTMLImageElement
      ? movingNode
      : movingNode.querySelector('img');
    if (image) selectImage(image);
    publishHtml();
  };

  const insertDivider = () => runCommand('insertHTML', '<hr style="border:0;border-top:1px solid #dddddd;margin:24px 0" />');

  const insertTable = () => runCommand(
    'insertHTML',
    '<table role="presentation" style="width:100%;border-collapse:collapse;margin:16px 0"><tbody><tr><td style="border:1px solid #dddddd;padding:12px">Cell 1</td><td style="border:1px solid #dddddd;padding:12px">Cell 2</td></tr><tr><td style="border:1px solid #dddddd;padding:12px">Cell 3</td><td style="border:1px solid #dddddd;padding:12px">Cell 4</td></tr></tbody></table>'
  );

  const insertButton = () => {
    const label = window.prompt('Button text:', 'SHOP NOW');
    if (!label) return;
    const href = window.prompt('Button link:', 'https://');
    if (!href) return;
    const safeHref = safeUrl(href);
    if (!safeHref) {
      window.alert('Please enter a valid http or https URL.');
      return;
    }
    runCommand(
      'insertHTML',
      `<p style="text-align:center;margin:24px 0"><a href="${escapeHtml(safeHref)}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:14px 28px;font-size:12px;font-weight:700;letter-spacing:1px">${escapeHtml(label)}</a></p>`
    );
  };

  const uploadImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      toast('Choose a JPG, PNG, WebP, or GIF image.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast('Image must be 5 MB or smaller.', 'error');
      return;
    }

    setUploadingImage(true);
    try {
      const uploaded = await adminApi.uploadImage(file);
      const src = escapeHtml(uploaded.data.url);
      runCommand('insertHTML', `<p style="text-align:center"><img src="${src}" alt="${escapeHtml(file.name)}" style="display:block;width:100%;max-width:600px;height:auto;margin:0 auto" /></p>`);
      toast('Image uploaded and added');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Image upload failed', 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const toolbarButton = (label: string, icon: ReactNode, onClick: () => void) => (
    <button
      key={label}
      type="button"
      title={label}
      aria-label={label}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className="grid h-9 min-w-9 place-items-center rounded border border-transparent px-2 text-[#5b606b] transition-colors hover:border-line hover:bg-[#f1f1f1] hover:text-[#17191f]"
    >
      {icon}
    </button>
  );

  const alignmentButtons = (
    <div className="flex items-center gap-1">
      {toolbarButton('Align left', <AlignLeft className="h-4 w-4" />, () => runCommand('justifyLeft'))}
      {toolbarButton('Align center', <AlignCenter className="h-4 w-4" />, () => runCommand('justifyCenter'))}
      {toolbarButton('Align right', <AlignRight className="h-4 w-4" />, () => runCommand('justifyRight'))}
    </div>
  );

  const insertLink = () => {
    const href = window.prompt('Link URL (https://):');
    if (!href) return;
    const safeHref = safeUrl(href, true);
    if (safeHref) runCommand('createLink', safeHref);
    else window.alert('Please enter a valid http, https, or mailto URL.');
  };

  const insertImageButton = toolbarButton(
    uploadingImage ? 'Uploading image...' : 'Upload image',
    <ImagePlus className="h-4 w-4" />,
    () => {
      if (!uploadingImage) imageInputRef.current?.click();
    }
  );

  const imageLayoutControls = selectedImage ? (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-xs font-semibold">Image width</span>
      <button
        type="button"
        onClick={() => resizeImage(imageWidth - 10)}
        className="grid h-8 w-8 place-items-center rounded border border-line bg-white text-base hover:bg-[#f1f1f1]"
        aria-label="Make image smaller"
      >
        −
      </button>
      <input
        type="range"
        min="10"
        max="100"
        step="5"
        value={imageWidth}
        onChange={(event) => resizeImage(Number(event.target.value))}
        aria-label="Resize selected image"
        className="w-40 accent-indigo-600"
      />
      <button
        type="button"
        onClick={() => resizeImage(imageWidth + 10)}
        className="grid h-8 w-8 place-items-center rounded border border-line bg-white text-base hover:bg-[#f1f1f1]"
        aria-label="Make image larger"
      >
        +
      </button>
      <label className="flex items-center gap-1 text-xs">
        <input
          type="number"
          min="10"
          max="100"
          step="1"
          value={imageWidth}
          onChange={(event) => resizeImage(Number(event.target.value))}
          aria-label="Image width percentage"
          className="h-8 w-16 border border-line bg-white px-2 text-right text-[#202124]"
        />
        %
      </label>
      <button
        type="button"
        onClick={() => resizeImage(100)}
        className="h-8 rounded border border-line bg-white px-3 text-xs font-medium hover:bg-[#f1f1f1]"
      >
        Fit to width
      </button>
      <span className="mx-1 h-5 border-l border-line" aria-hidden="true" />
      <span className="text-xs font-semibold">Position</span>
      {([
        ['left', <AlignLeft className="h-4 w-4" />],
        ['center', <AlignCenter className="h-4 w-4" />],
        ['right', <AlignRight className="h-4 w-4" />],
      ] as const).map(([alignment, icon]) => (
        <button
          key={alignment}
          type="button"
          onClick={() => alignImage(alignment)}
          className="grid h-8 w-8 place-items-center rounded border border-line bg-white hover:bg-[#f1f1f1]"
          aria-label={`Align image ${alignment}`}
          title={`Align ${alignment}`}
        >
          {icon}
        </button>
      ))}
      <span className="text-[11px] text-[#626975]">Drag image to move it between sections</span>
    </div>
  ) : (
    <p className="text-xs text-[#626975]">Select an image in the canvas to resize or align it. Drag images to move them between sections.</p>
  );

  return (
    <section aria-label="Email content editor" className="overflow-hidden border border-line bg-white text-[#202124]">
      <div className="flex overflow-x-auto border-b border-line bg-[#f5f5f6]" role="tablist" aria-label="Email editor ribbon">
        {RIBBON_TABS.map((tab) => (
          <button
            key={tab}
            id={`email-ribbon-${tab.toLowerCase()}`}
            type="button"
            role="tab"
            aria-selected={activeRibbonTab === tab}
            aria-controls="email-ribbon-panel"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setActiveRibbonTab(tab)}
            className={`shrink-0 border-b-2 px-4 py-3 text-[12px] font-medium transition-colors ${
              activeRibbonTab === tab
                ? 'border-[#d3ae70] bg-white text-[#17191f]'
                : 'border-transparent text-[#626975] hover:bg-white/70 hover:text-[#17191f]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div
        id="email-ribbon-panel"
        role="tabpanel"
        aria-labelledby={`email-ribbon-${activeRibbonTab.toLowerCase()}`}
        className="min-h-[76px] border-b border-line bg-white px-3 py-3 sm:px-4"
      >
        {activeRibbonTab === 'File' && (
          <div className="flex flex-wrap items-center gap-2">
            {toolbarButton('Save draft', <Save className="h-4 w-4" />, onSaveDraft)}
            {toolbarButton('Download HTML', <Download className="h-4 w-4" />, onDownloadHtml)}
            {ribbonContent.File}
          </div>
        )}

        {activeRibbonTab === 'Home' && (
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="email-heading-style">Text style</label>
            <select
              id="email-heading-style"
              defaultValue="p"
              onChange={(event) => runCommand('formatBlock', event.target.value)}
              className="h-9 rounded border border-line bg-white px-2 text-[12px] text-[#202124]"
            >
              <option value="p">Paragraph</option>
              <option value="h1">Heading 1</option>
              <option value="h2">Heading 2</option>
              <option value="h3">Heading 3</option>
            </select>
            <label className="sr-only" htmlFor="email-font-size">Font size</label>
            <select
              id="email-font-size"
              defaultValue="3"
              onChange={(event) => runCommand('fontSize', event.target.value)}
              className="h-9 rounded border border-line bg-white px-2 text-[12px] text-[#202124]"
            >
              <option value="3">12 px</option>
              <option value="4">14 px</option>
              <option value="5">18 px</option>
              <option value="6">24 px</option>
              <option value="7">32 px</option>
            </select>
            {toolbarButton('Bold', <Bold className="h-4 w-4" />, () => runCommand('bold'))}
            {toolbarButton('Italic', <Italic className="h-4 w-4" />, () => runCommand('italic'))}
            {toolbarButton('Underline', <Underline className="h-4 w-4" />, () => runCommand('underline'))}
            {toolbarButton('Undo', <Undo2 className="h-4 w-4" />, () => runCommand('undo'))}
            {toolbarButton('Redo', <Redo2 className="h-4 w-4" />, () => runCommand('redo'))}
            {toolbarButton('Clear formatting', <RemoveFormatting className="h-4 w-4" />, () => runCommand('removeFormat'))}
            {toolbarButton('Bulleted list', <List className="h-4 w-4" />, () => runCommand('insertUnorderedList'))}
            {toolbarButton('Numbered list', <ListOrdered className="h-4 w-4" />, () => runCommand('insertOrderedList'))}
            <label className="ml-auto flex h-9 items-center gap-2 px-2 text-[11px] text-[#5b606b]">
              Text color
              <input
                type="color"
                aria-label="Text color"
                defaultValue="#202124"
                className="h-6 w-7 cursor-pointer border-0 bg-transparent p-0"
                onChange={(event) => runCommand('foreColor', event.target.value)}
              />
            </label>
          </div>
        )}

        {activeRibbonTab === 'Insert' && (
          <div className="flex flex-wrap items-center gap-2">
            {toolbarButton('Add link', <Link2 className="h-4 w-4" />, insertLink)}
            {insertImageButton}
            {toolbarButton('Add button', <Plus className="h-4 w-4" />, insertButton)}
            {toolbarButton('Add heading', <Heading2 className="h-4 w-4" />, () => runCommand('formatBlock', 'h2'))}
            {toolbarButton('Insert divider', <Minus className="h-4 w-4" />, insertDivider)}
            {toolbarButton('Insert 2 × 2 table', <Table2 className="h-4 w-4" />, insertTable)}
          </div>
        )}

        {activeRibbonTab === 'Design' && (
          <div className="flex flex-wrap items-center gap-4">
            {ribbonContent.Design || <p className="text-xs text-muted">Choose a branded layout or start with a blank email.</p>}
          </div>
        )}

        {activeRibbonTab === 'Layout' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-semibold">Text alignment</span>
              {alignmentButtons}
            </div>
            <div className="border-t border-line pt-3">{imageLayoutControls}</div>
          </div>
        )}

        {activeRibbonTab === 'Mailings' && (
          <div className="flex flex-wrap items-center gap-4">
            {ribbonContent.Mailings || <p className="text-xs text-muted">Enter recipients or select active subscribers.</p>}
          </div>
        )}

        {activeRibbonTab === 'Review' && (
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={spellCheck} onChange={(event) => setSpellCheck(event.target.checked)} />
              Check spelling while typing
            </label>
            <span className="text-xs text-muted">{wordCount} words · {characterCount} characters</span>
            {ribbonContent.Review}
          </div>
        )}

        {activeRibbonTab === 'View' && (
          <div className="flex flex-wrap items-center gap-4">
            {ribbonContent.View || <p className="text-xs text-muted">Use the device preview controls beside the editor.</p>}
          </div>
        )}

        {activeRibbonTab === 'Help' && (
          <div className="space-y-1 text-xs text-muted">
            <p>Edit text directly on the canvas. Select an image to resize or align it from Layout.</p>
            <p>Use Insert for images, links, buttons, dividers, and tables. Send a test before sending a campaign.</p>
            {ribbonContent.Help}
          </div>
        )}
      </div>

      <input
        ref={imageInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(event) => void uploadImage(event)}
      />

      <div className="bg-[#f1f3f5] p-4 sm:p-6">
        <div className="mx-auto max-w-[680px] border border-line bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Email canvas</span>
            <span className="text-[10px] text-muted">Click text to edit · Select text to format · Click image to resize</span>
          </div>
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            role="textbox"
            aria-label="Editable email content"
            aria-multiline="true"
            onClick={(event) => {
              const target = event.target;
              if (target instanceof HTMLImageElement) selectImage(target);
              else setSelectedImage(null);
            }}
            onDragStart={startImageDrag}
            onDragOver={(event) => {
              if (draggedNodeRef.current) event.preventDefault();
            }}
            onDrop={moveDraggedImage}
            onDragEnd={() => {
              draggedNodeRef.current = null;
            }}
            onInput={publishHtml}
            spellCheck={spellCheck}
            className="min-h-[520px] overflow-x-auto p-4 outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-200 sm:p-6"
          />
        </div>
      </div>
    </section>
  );
}
