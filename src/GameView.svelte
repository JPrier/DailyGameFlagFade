<script>
  export let game;
  export let puzzle;
  export let state;
  export let latestEvaluation = null;
  export let submitInput;

  let guess = '';

  const stageLabels = [
    'palette',
    'pixelated',
    'blurred',
    'shape and emblem',
    'near-full',
    'full',
  ];

  const countries = [
    'Japan',
    'JP',
    'Canada',
    'Bangladesh',
    'Indonesia',
    'South Korea',
    'Brazil',
    'Palau',
    'France',
    'Germany',
    'United States',
    'United Kingdom',
    'Italy',
    'Spain',
    'Mexico',
    'India',
    'China',
    'Australia',
    'South Africa',
    'Nigeria',
    'Sweden',
    'Norway',
    'Switzerland',
    'Turkey',
    'Argentina',
    'Kenya',
  ];

  $: extension = puzzle?.extension ?? {};
  $: revealedStage = Math.min(Number(state?.publicState?.revealedStage ?? state?.currentStage ?? 0), (extension.assetStages?.length ?? 1) - 1);
  $: activeStage = extension.assetStages?.[revealedStage];
  $: assetUrl = activeStage ? assetPath(activeStage.assetPath) : '';
  $: history = state?.publicState?.history ?? [];
  $: latestFeedback = latestEvaluation?.feedback ?? (history.length ? history[history.length - 1]?.feedback : []);
  $: reveal = state?.publicState?.reveal;
  $: disabled = state?.status === 'won' || state?.status === 'lost';
  $: validation = latestEvaluation?.outcome === 'invalid' ? latestEvaluation.message : '';
  $: colorFeedback = feedbackValue(latestFeedback, 'dominantColors');
  $: continentFeedback = feedbackValue(latestFeedback, 'continent');
  $: emblemFeedback = feedbackValue(latestFeedback, 'emblem');
  $: stripeFeedback = feedbackValue(latestFeedback, 'stripeOrientation');
  $: similarFeedback = feedbackValue(latestFeedback, 'similar');

  function basePath() {
    const base = import.meta.env.BASE_URL ?? '/';
    if (!base || base === '/') return '';
    return `/${base.replace(/^\/+|\/+$/g, '')}`;
  }

  function withBase(path) {
    if (/^[a-z][a-z\d+.-]*:/i.test(path)) return path;
    const base = basePath();
    if (!base) return path.startsWith('/') ? path : `/${path}`;
    if (path === base || path.startsWith(`${base}/`)) return path;
    return `${base}${path.startsWith('/') ? path : `/${path}`}`;
  }

  function assetPath(path) {
    const rel = path.replace(/^content\/assets\/?/, '');
    return withBase(`${game.assetBaseUrl}/${rel}`);
  }

  function feedbackValue(feedback, key) {
    const item = feedback.find((entry) => entry.key === key);
    if (!item) return '';
    return formatValue(item.value);
  }

  function formatValue(value) {
    if (Array.isArray(value)) return value.length ? value.join(', ') : 'none';
    if (typeof value === 'boolean') return value ? 'yes' : 'no';
    return String(value);
  }

  async function submit() {
    await submitInput({ kind: 'text', value: guess });
    guess = '';
  }
</script>

<section class="flag-fade" data-testid="game-root" aria-live="polite">
  <header class="flag-fade__header">
    <div>
      <h2 data-testid="puzzle-title">{puzzle.display.title}</h2>
      <p data-testid="initial-prompt">{puzzle.display.initialPrompt}</p>
    </div>
    <div class="flag-fade__meter" aria-label="Current clue stage">
      <span data-testid="clue-stage">{revealedStage}</span>
      <span data-testid="flag-stage-label">{stageLabels[revealedStage] ?? `stage ${revealedStage}`}</span>
    </div>
  </header>

  <figure class="flag-fade__flag">
    {#if assetUrl}
      <img data-testid="flag-image" src={assetUrl} alt={`Obscured flag clue, ${stageLabels[revealedStage] ?? `stage ${revealedStage}`}`} />
    {/if}
  </figure>

  <form class="flag-fade__form" on:submit|preventDefault={submit}>
    <label for="flag-fade-guess">Country guess</label>
    <input
      id="flag-fade-guess"
      data-testid="guess-input"
      bind:value={guess}
      disabled={disabled}
      autocomplete="off"
      list="flag-fade-candidates"
      aria-describedby={validation ? 'flag-fade-validation' : undefined}
    />
    <datalist id="flag-fade-candidates">
      {#each countries as country}
        <option value={country}></option>
      {/each}
    </datalist>
    <button data-testid="submit-guess" type="submit" disabled={disabled}>Guess country</button>
  </form>

  {#if state.publicState.message}
    <p data-testid="status-banner" id="flag-fade-validation" role="status">{state.publicState.message}</p>
  {:else}
    <p data-testid="status-banner" role="status">Make a guess.</p>
  {/if}

  <div class="flag-fade__feedback-strip" aria-label="Latest flag feedback">
    <p data-testid="flag-color-feedback"><strong>Colors</strong><span>{colorFeedback || 'waiting'}</span></p>
    <p data-testid="flag-continent-feedback"><strong>Continent</strong><span>{continentFeedback || 'waiting'}</span></p>
    <p data-testid="flag-design-feedback"><strong>Design</strong><span>{emblemFeedback || 'waiting'} / {stripeFeedback || 'waiting'}</span></p>
    <p data-testid="flag-similar-feedback"><strong>Similar</strong><span>{similarFeedback || 'waiting'}</span></p>
  </div>

  <p class="flag-fade__count">Guesses <span data-testid="guess-count">{state.guessCount}</span> / {state.maxGuesses}</p>

  <section data-testid="guess-history" class="flag-fade__history" aria-label="Guess history">
    {#each history as entry}
      <article class="flag-fade__history-row">
        <h3>{entry.guess}</h3>
        <div data-testid="feedback-panel" class="flag-fade__feedback-grid">
          {#each entry.feedback as item}
            <p data-testid={`feedback-row-${item.key}`} class:good={item.severity === 'good'} class:bad={item.severity === 'bad'}>
              <strong>{item.label}</strong>
              <span>{formatValue(item.value)}</span>
            </p>
          {/each}
        </div>
      </article>
    {/each}
  </section>

  {#if latestEvaluation?.feedback?.length}
    <div class="flag-fade__latest" aria-label="Latest feedback">
      {#each latestEvaluation.feedback as item}
        <p data-testid={`feedback-row-${item.key}`}>
          <strong>{item.label}</strong>: <span>{formatValue(item.value)}</span>
        </p>
      {/each}
    </div>
  {/if}

  {#if reveal}
    <aside class="flag-fade__reveal" data-testid="answer-reveal">
      <h3>{reveal.canonicalName}</h3>
      <p>{reveal.iso2} / {reveal.iso3} · {reveal.continent}</p>
      <p>Dominant colors: {reveal.dominantColors.join(', ')}</p>
      <p>The full final flag is now visible in the clue area.</p>
    </aside>
  {/if}
</section>

<style>
  .flag-fade {
    display: grid;
    gap: 1rem;
  }

  .flag-fade__header {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: end;
    justify-content: space-between;
  }

  .flag-fade__header h2 {
    margin: 0 0 0.25rem;
  }

  .flag-fade__header p {
    margin: 0;
    color: #465057;
  }

  .flag-fade__meter {
    display: grid;
    min-width: 9rem;
    padding: 0.6rem 0.75rem;
    border: 1px solid rgba(28, 38, 45, 0.18);
    border-radius: 8px;
    background: #f7f8f2;
  }

  .flag-fade__meter span:first-child {
    font-size: 1.35rem;
    font-weight: 800;
  }

  .flag-fade__flag {
    display: grid;
    place-items: center;
    min-height: 16rem;
    margin: 0;
    padding: 1.25rem;
    border: 1px solid rgba(28, 38, 45, 0.16);
    border-radius: 8px;
    background: linear-gradient(135deg, #eef3f4 0%, #f8f2e7 100%);
  }

  .flag-fade__flag img {
    display: block;
    width: min(100%, 42rem);
    aspect-ratio: 3 / 2;
    object-fit: contain;
    filter: drop-shadow(0 0.75rem 1.2rem rgba(28, 38, 45, 0.16));
  }

  .flag-fade__form {
    display: grid;
    grid-template-columns: minmax(12rem, 1fr) auto;
    gap: 0.75rem;
    align-items: end;
  }

  .flag-fade__form label {
    grid-column: 1 / -1;
    font-weight: 700;
  }

  .flag-fade__form input {
    min-width: 0;
  }

  .flag-fade__feedback-strip,
  .flag-fade__feedback-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
    gap: 0.65rem;
  }

  .flag-fade__feedback-strip p,
  .flag-fade__feedback-grid p {
    display: grid;
    gap: 0.2rem;
    margin: 0;
    padding: 0.65rem;
    border: 1px solid rgba(28, 38, 45, 0.14);
    border-radius: 8px;
    background: #ffffff;
  }

  .flag-fade__feedback-grid p.good {
    border-color: rgba(23, 113, 72, 0.4);
    background: rgba(23, 113, 72, 0.08);
  }

  .flag-fade__feedback-grid p.bad {
    border-color: rgba(164, 56, 48, 0.32);
    background: rgba(164, 56, 48, 0.07);
  }

  .flag-fade__count {
    margin: 0;
    font-weight: 700;
  }

  .flag-fade__history {
    display: grid;
    gap: 0.75rem;
  }

  .flag-fade__history-row,
  .flag-fade__reveal {
    border-left: 0.25rem solid #347d7f;
    padding: 0.75rem 1rem;
    background: rgba(52, 125, 127, 0.08);
  }

  .flag-fade__history-row h3,
  .flag-fade__reveal h3 {
    margin: 0 0 0.65rem;
  }

  .flag-fade__latest {
    color: #5b4b19;
  }

  @media (max-width: 560px) {
    .flag-fade__form {
      grid-template-columns: 1fr;
    }

    .flag-fade__flag {
      min-height: 12rem;
      padding: 0.75rem;
    }
  }
</style>
