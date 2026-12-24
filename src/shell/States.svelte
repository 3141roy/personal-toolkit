<script>
  import VerifyNote from './VerifyNote.svelte';

  export let state = 'empty';
  export let progress = 0;
  export let error = null;
</script>

<div role="status">
  {#if state === 'working'}
    <div class="state working">
      <p><slot name="working">Processing...</slot></p>
      <progress value={progress} max="100"></progress>
    </div>
  {:else if state === 'done'}
    <div class="state done">
      <slot name="done">✓ Done</slot>
      <VerifyNote />
    </div>
  {:else if state === 'error'}
    <div class="state error">
      <slot name="error">Something went wrong... mind trying again?</slot>
    </div>
  {/if}
</div>

<style>
  .state {
    padding: 1rem;
    margin: 1rem 0;
    border-radius: 4px;
  }

  .working {
    background-color: rgba(40, 59, 73, 0.05);
  }

  .done {
    background-color: rgba(138, 51, 36, 0.08);
    color: var(--color-oxblood);
  }

  .done :global(a[download]:not(li a)),
  .done :global(a[target='_blank']:not(li a)) {
    display: inline-block;
    margin-right: 0.4rem;
    padding: 0.5rem 1.1rem;
    border: 1px solid var(--color-line);
    border-radius: 4px;
    background-color: var(--color-paper);
    color: var(--color-ink);
    text-decoration: none;
  }

  .done :global(a[download]:not(li a)) {
    border-color: #8a3324;
    background-color: #8a3324;
    color: #f4efe4;
    font-weight: 600;
  }

  .done :global(a[target='_blank']:not(li a):hover) {
    border-color: var(--color-oxblood);
  }

  .done :global(a[download]:not(li a):hover) {
    background-color: #742a1d;
  }

  .error {
    background-color: rgba(138, 51, 36, 0.12);
    color: var(--color-ink);
  }

  progress {
    width: 100%;
  }
</style>
