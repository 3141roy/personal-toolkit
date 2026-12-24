<script>
  import { decodeText } from '../lib/decodeText';
  import { matchesAccept } from '../lib/matchesAccept';
  import { sharedCopy } from '../lib/copy/shared';

  const MAX_BYTES = 5 * 1024 * 1024;

  let { value = $bindable(''), accept, placeholder = '', onfile } = $props();

  const id = $props.id();
  let picker;
  let dragging = $state(false);
  let problem = $state('');

  let extensions = $derived(accept.split(',').filter((part) => part.startsWith('.')));

  async function load(fileList) {
    const files = Array.from(fileList);
    if (files.length === 0) return;
    problem = '';
    if (files.length > 1) {
      problem = sharedCopy.oneFile;
      return;
    }
    const [file] = files;
    if (!matchesAccept(file, accept)) {
      problem = sharedCopy.wrongTextFile(extensions.join(', '));
      return;
    }
    if (file.size > MAX_BYTES) {
      problem = sharedCopy.textFileTooBig;
      return;
    }
    try {
      value = decodeText(await file.arrayBuffer());
      onfile?.();
    } catch {
      problem = sharedCopy.textFileUnreadable;
    }
  }

  function hasFiles(e) {
    return e.dataTransfer?.types.includes('Files');
  }

  function handleDragOver(e) {
    if (!hasFiles(e)) return;
    e.preventDefault();
    dragging = true;
  }

  function handleDragLeave(e) {
    if (!e.relatedTarget) dragging = false;
  }

  function handleDrop(e) {
    dragging = false;
    if (!hasFiles(e)) return;
    e.preventDefault();
    load(e.dataTransfer.files);
  }

  function handlePaste(e) {
    const files = Array.from(e.clipboardData?.files ?? []);
    if (!files.some((file) => matchesAccept(file, accept))) return;
    e.preventDefault();
    load(files);
  }

  function handlePick(e) {
    load(e.target.files);
    e.target.value = '';
  }
</script>

<svelte:window ondragover={handleDragOver} ondragleave={handleDragLeave} ondrop={handleDrop} />

<div class="text-input">
  <div class="head">
    <label for={id}>{sharedCopy.input}</label>
    <button type="button" onclick={() => picker.click()}>{sharedCopy.openFile}</button>
    <input bind:this={picker} type="file" {accept} onchange={handlePick} hidden />
  </div>
  <textarea
    {id}
    bind:value
    {placeholder}
    class:dragging
    spellcheck="false"
    onpaste={handlePaste}
    oninput={() => (problem = '')}></textarea>
  {#if problem}
    <p class="problem" role="alert">{problem}</p>
  {/if}
</div>

<style>
  .text-input {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: var(--size-sm);
    color: var(--color-muted);
  }

  .head button {
    padding: 0.3rem 0.7rem;
    font-size: var(--size-sm);
  }

  textarea {
    width: 100%;
    box-sizing: border-box;
    font-family: monospace;
    font-size: var(--size-sm);
    padding: 0.75rem;
    min-height: 180px;
    resize: vertical;
    border: 1px solid var(--color-line);
    border-radius: 4px;
    background: var(--color-paper);
    color: var(--color-ink);
  }

  textarea.dragging {
    border-color: var(--color-oxblood);
    background-color: rgba(138, 51, 36, 0.05);
  }

  .problem {
    margin: 0;
    font-size: var(--size-sm);
    color: var(--color-oxblood);
  }
</style>
