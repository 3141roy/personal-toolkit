<script>
  import Dropzone from '../../shell/Dropzone.svelte';
  import States from '../../shell/States.svelte';
  import ModelConsent from '../../shell/ModelConsent.svelte';
  import { runWorkerJob } from '../../lib/workers/runWorkerJob';
  import { isCached } from '../../lib/model/modelLoader';
  import { copy } from './copy';
  import ImageStage from '../../shell/ImageStage.svelte';
  import UseResultIn from '../../shell/UseResultIn.svelte';
  import { githubUrl } from '../../config/site';
  import { MODELS } from './bgRemove';

  let model = $state('general');
  let state = $state('empty');
  let progress = $state(0);
  let error = $state(null);
  let workerLoadFailed = $state(false);
  let inputFile = $state(null);
  let downloadName = $derived(`no-bg-${inputFile?.name?.replace(/\.[^.]+$/, '') ?? 'image'}.png`);
  let inputUrl = $state(null);
  let resultUrl = $state(null);
  let resultBlob = $state(null);
  let showConsent = $state(false);

  function reset() {
    if (inputUrl) URL.revokeObjectURL(inputUrl);
    inputUrl = null;
    inputFile = null;
    resultUrl = null;
    state = 'empty';
  }

  async function handleFiles(event) {
    const file = event.detail[0];
    if (!file) return;
    inputFile = file;
    inputUrl = URL.createObjectURL(file);
    await run();
  }

  async function run() {
    if (!inputFile) return;
    resultUrl = null;
    state = 'empty';
    showConsent = false;

    if (await isCached(MODELS[model].url)) {
      start();
    } else {
      showConsent = true;
    }
  }

  function chooseModel(id) {
    model = id;
    run();
  }

  function onConsent() {
    showConsent = false;
    start();
  }

  function start() {
    if (!inputFile) return;
    state = 'working';
    progress = 0;
    error = null;
    workerLoadFailed = false;

    const worker = new Worker(new URL('./bgRemove.worker.ts', import.meta.url), {
      type: 'module',
    });

    runWorkerJob(
      worker,
      { input: inputFile, model },
      {
        onProgress: (percent) => {
          progress = percent;
        },
        onDone: (result) => {
          resultBlob = result;
          resultUrl = URL.createObjectURL(result);
          state = 'done';
        },
        onError: (message, failedToLoad) => {
          if (failedToLoad) {
            workerLoadFailed = true;
          } else {
            error = message;
          }
          state = 'error';
        },
      },
    );
  }
</script>

<p class="wip-note">
  Under active development, results can be rough. Found a bug or want to help? <a
    href={`${githubUrl}/issues`}
  >
    Open an issue
  </a>
  or <a href={`${githubUrl}/pulls`}>send a PR</a>.
</p>

<fieldset class="model-picker" disabled={state === 'working'}>
  <legend>{copy.modelLegend}</legend>
  {#each Object.keys(MODELS) as id (id)}
    <label>
      <input type="radio" name="model" checked={model === id} onchange={() => chooseModel(id)} />
      <span>
        <strong>{copy.models[id].label}</strong>
        <small>{MODELS[id].sizeMb}MB. {copy.models[id].detail}</small>
      </span>
    </label>
  {/each}
</fieldset>

{#if inputFile}
  <ImageStage src={inputUrl} {resultUrl} checker name={inputFile.name} onreset={reset} />
{:else}
  <Dropzone accept="image/png,image/jpeg,image/webp" on:files={handleFiles} />
{/if}

{#if showConsent}
  <ModelConsent
    sizeMb={MODELS[model].sizeMb}
    note={copy.consentNote}
    on:confirm={onConsent}
    on:cancel={() => (showConsent = false)}
  />
{/if}

<States {state} {progress} {error} loaded={!!inputFile}>
  <span slot="empty">{copy.empty}</span>
  <span slot="working">{copy.working}</span>
  <div slot="done">
    {#if resultUrl && inputUrl}
      <a href={resultUrl} download={downloadName}>{copy.download}</a>
      <div>
        <UseResultIn blob={resultBlob} name={downloadName} from="bg-remove" />
      </div>
    {/if}
  </div>
  <span slot="error">{workerLoadFailed ? copy.errorWorkerLoad : copy.error}</span>
</States>

<style>
  .wip-note {
    font-family: var(--font-hand);
    font-size: 1.2rem;
    color: var(--color-muted);
    margin: 0 0 0.75rem;
  }

  .wip-note a {
    color: var(--color-oxblood);
  }

  .model-picker {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem 1.5rem;
    margin: 0 0 1rem;
    padding: 0;
    border: 0;
    font-size: var(--size-sm);
  }

  .model-picker legend {
    padding: 0;
    margin-bottom: 0.4rem;
    color: var(--color-muted);
  }

  .model-picker label {
    display: flex;
    align-items: flex-start;
    gap: 0.4rem;
    cursor: pointer;
  }

  .model-picker span {
    display: flex;
    flex-direction: column;
  }

  .model-picker small {
    color: var(--color-muted);
  }
</style>
