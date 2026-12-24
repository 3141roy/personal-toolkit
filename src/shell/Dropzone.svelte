<script>
  import { createEventDispatcher, onMount } from 'svelte';
  import { take } from '../lib/handoff';
  import { matchesAccept } from '../lib/matchesAccept';
  import { looksEncrypted } from '../lib/pdf/looksEncrypted';
  import LockedPdfNotice from './LockedPdfNotice.svelte';
  import { sharedCopy } from '../lib/copy/shared';

  const dispatch = createEventDispatcher();

  export let accept = '';
  export let rejectLocked = false;
  export let multiple = false;
  export let item = 'file';
  export let formats = '';
  export let loaded = false;
  export let takes = item === 'photo' ? formats : `${item}s`;
  export let explainRejected = true;

  $: mode = loaded ? (multiple ? 'more' : 'change') : multiple ? 'many' : 'one';
  $: chooseLabel = loaded
    ? sharedCopy.drop.choose
    : multiple
      ? sharedCopy.drop.chooseMany
      : sharedCopy.drop.chooseOne;

  let lockedCount = 0;
  let tooMany = false;
  let skipped = [];

  let isDragging = false;
  let inputElement;

  async function isLockedPdf(file) {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    return isPdf && looksEncrypted(new Uint8Array(await file.arrayBuffer()));
  }

  async function handleFiles(fileList) {
    const all = Array.from(fileList);
    const accepted = all.filter((f) => matchesAccept(f, accept));
    const rejected = all.filter((f) => !matchesAccept(f, accept));
    let files = accepted;
    lockedCount = 0;
    skipped = explainRejected ? rejected : [];
    tooMany = !multiple && accepted.length > 1;
    if (tooMany) return;
    if (rejectLocked) {
      const flags = await Promise.all(accepted.map(isLockedPdf));
      files = accepted.filter((_, i) => !flags[i]);
      lockedCount = accepted.length - files.length;
    }
    if (files.length > 0) dispatch('files', files);
    if (lockedCount > 0 && files.length === 0) dispatch('blocked');
    if (rejected.length > 0) dispatch('rejected', rejected);
  }

  onMount(async () => {
    const file = await take();
    if (file) handleFiles([file]);
  });

  function handleDrop(e) {
    e.preventDefault();
    isDragging = false;
    handleFiles(e.dataTransfer.files);
  }

  function handleDragOver(e) {
    e.preventDefault();
    isDragging = true;
  }

  function handleDragLeave() {
    isDragging = false;
  }

  function handleInputChange(e) {
    handleFiles(e.target.files);
  }

  function handlePaste(e) {
    const t = e.target;
    if (
      t instanceof HTMLElement &&
      t.closest('input:not([type="file"]), textarea, [contenteditable]')
    )
      return;
    const files = e.clipboardData?.files;
    if (!files?.length) return;
    e.preventDefault();
    handleFiles(files);
  }

  function openPicker() {
    inputElement.click();
  }

  function handleKeydown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openPicker();
    }
  }
</script>

<svelte:window on:paste={handlePaste} />

<div
  class="dropzone"
  class:dragging={isDragging}
  class:loaded
  on:click={openPicker}
  on:keydown={handleKeydown}
  on:drop={handleDrop}
  on:dragover={handleDragOver}
  on:dragleave={handleDragLeave}
  role="button"
  tabindex="0"
>
  <p class="prompt">
    <span class="with-mouse">{sharedCopy.drop[mode](item)} <u>{chooseLabel}</u></span>
    <span class="with-touch"><u>{sharedCopy.tap[mode](item)}</u></span>
  </p>
  {#if formats && !loaded}
    <p class="formats">{formats}</p>
  {/if}
  <input
    bind:this={inputElement}
    type="file"
    {multiple}
    {accept}
    on:change={handleInputChange}
    style="display: none"
  />
</div>

{#if tooMany}
  <p class="too-many" role="alert">{sharedCopy.oneFile}</p>
{/if}

{#if skipped.length > 0}
  <p class="skipped" role="alert">
    {sharedCopy.skipped(skipped.length === 1 ? skipped[0].name : `${skipped.length} files`, takes)}
  </p>
{/if}

{#if lockedCount > 0}
  <LockedPdfNotice count={lockedCount} />
{/if}

<style>
  .too-many,
  .skipped {
    margin: 0.75rem 0 0;
    font-size: var(--size-sm);
    color: var(--color-oxblood);
    overflow-wrap: anywhere;
  }

  .dropzone {
    border: 2px dashed color-mix(in srgb, var(--color-muted) 55%, transparent);
    border-radius: 8px;
    padding: 2.7rem 1.5rem;
    text-align: center;
    cursor: pointer;
    transition: background-color 0.2s;
  }

  .dropzone.loaded {
    padding: 0.85rem 1.1rem;
    text-align: left;
  }

  .prompt {
    margin: 0;
    font-family: var(--font-serif);
    font-size: 1.3rem;
  }

  .loaded .prompt {
    font-family: var(--font-body);
    font-size: var(--size-base);
  }

  .prompt u {
    color: var(--color-oxblood);
    text-underline-offset: 3px;
  }

  .formats {
    margin: 0.5rem 0 0;
    font-size: var(--size-sm);
    color: var(--color-muted);
  }

  .with-touch {
    display: none;
  }

  @media (hover: none) and (pointer: coarse) {
    .with-mouse {
      display: none;
    }

    .with-touch {
      display: inline;
    }
  }

  @media (max-width: 600px) {
    .dropzone:not(.loaded) {
      padding: 2.1rem 1rem;
    }
  }

  .dropzone.dragging {
    background-color: rgba(132, 51, 36, 0.05);
    border-color: var(--color-oxblood);
  }
</style>
