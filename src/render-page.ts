import type { DigestData, NewsItem } from "./types";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getRegionLabel(region: NewsItem["region"]): string {
  return region === "domestic" ? "国内" : "海外";
}

function renderItem(item: NewsItem): string {
  return `
    <article
      class="card"
      data-keyword="${escapeHtml(item.matchedKeyword)}"
      data-region="${escapeHtml(item.region)}"
      data-source="${escapeHtml(item.source)}"
    >
      <div class="card-topline">
        <span class="pill pill-region">${getRegionLabel(item.region)}</span>
        <span class="pill pill-source">${escapeHtml(item.source)}</span>
      </div>
      <div class="card-meta">
        <span>${escapeHtml(item.publishedAt)}</span>
        <span>关键词：${escapeHtml(item.matchedKeyword)}</span>
      </div>
      <h2>${escapeHtml(item.title)}</h2>
      <p class="summary-zh">${escapeHtml(item.summaryZh)}</p>
      <p class="summary-original">${escapeHtml(item.summary)}</p>
      <div class="card-footer">
        <span class="tag">来源：${escapeHtml(item.source)}</span>
        <a href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer">查看原文</a>
      </div>
    </article>
  `;
}

function renderChips(
  entries: Array<[string, number]>,
  filterType: "keyword" | "region" | "source"
): string {
  return entries
    .map(
      ([label, count]) => `
        <button
          class="chip"
          type="button"
          data-filter-type="${filterType}"
          data-filter-value="${escapeHtml(label)}"
        >
          ${escapeHtml(label)} <span>${count}</span>
        </button>
      `
    )
    .join("");
}

export function renderDigestPage(data: DigestData): string {
  const keywordCounts = new Map<string, number>();
  const regionCounts = new Map<string, number>();
  const sourceCounts = new Map<string, number>();

  for (const item of data.items) {
    keywordCounts.set(item.matchedKeyword, (keywordCounts.get(item.matchedKeyword) ?? 0) + 1);
    const regionLabel = getRegionLabel(item.region);
    regionCounts.set(regionLabel, (regionCounts.get(regionLabel) ?? 0) + 1);
    sourceCounts.set(item.source, (sourceCounts.get(item.source) ?? 0) + 1);
  }

  const keywordButtons = renderChips(
    Array.from(keywordCounts.entries()).sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0])),
    "keyword"
  );

  const regionButtons = renderChips(
    Array.from(regionCounts.entries()).sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0])),
    "region"
  );

  const sourceButtons = renderChips(
    Array.from(sourceCounts.entries()).sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0])),
    "source"
  );

  const cards = data.items.length > 0
    ? data.items.map(renderItem).join("")
    : `<div class="empty">今天还没有抓到匹配关键词的资讯，你可以稍后再刷新一次。</div>`;

  return `<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(data.title)}</title>
    <style>
      :root {
        --bg: #f5efe4;
        --panel: rgba(255, 251, 245, 0.82);
        --panel-strong: #fffaf1;
        --ink: #1c252b;
        --muted: #65727b;
        --line: rgba(122, 103, 77, 0.16);
        --accent: #c55a36;
        --accent-deep: #8f3f26;
        --accent-soft: rgba(197, 90, 54, 0.1);
        --teal: #21404b;
        --shadow: 0 20px 60px rgba(58, 43, 28, 0.1);
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        color: var(--ink);
        font-family: Georgia, "Times New Roman", serif;
        background:
          radial-gradient(circle at top left, rgba(197, 90, 54, 0.18), transparent 26%),
          radial-gradient(circle at top right, rgba(33, 64, 75, 0.14), transparent 22%),
          linear-gradient(180deg, #f7f2ea 0%, #efe4d4 100%);
      }

      .shell {
        width: min(1180px, calc(100% - 28px));
        margin: 28px auto 48px;
      }

      .hero {
        position: relative;
        overflow: hidden;
        padding: 34px;
        border-radius: 30px;
        background:
          radial-gradient(circle at 85% 15%, rgba(255, 232, 214, 0.18), transparent 18%),
          linear-gradient(135deg, #17262d 0%, #21404b 50%, #c55a36 100%);
        color: #fff8f0;
        box-shadow: 0 28px 80px rgba(23, 38, 45, 0.22);
      }

      .hero::after {
        content: "";
        position: absolute;
        inset: auto -80px -120px auto;
        width: 300px;
        height: 300px;
        border-radius: 50%;
        background: rgba(255, 248, 240, 0.08);
        filter: blur(8px);
      }

      .eyebrow {
        margin: 0 0 10px;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        font-size: 12px;
        color: #ffd8c8;
      }

      h1 {
        margin: 0;
        font-size: clamp(34px, 5vw, 62px);
        line-height: 0.95;
      }

      .hero-copy {
        max-width: 760px;
        margin-top: 14px;
        font-size: 17px;
        line-height: 1.75;
        color: rgba(255, 248, 240, 0.92);
      }

      .hero-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 14px;
        margin-top: 26px;
      }

      .hero-stat {
        padding: 16px 18px;
        border-radius: 18px;
        background: rgba(255, 248, 240, 0.09);
        border: 1px solid rgba(255, 248, 240, 0.16);
        backdrop-filter: blur(8px);
      }

      .hero-stat strong {
        display: block;
        font-size: 12px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #ffd8c8;
      }

      .hero-stat span {
        display: block;
        margin-top: 8px;
        font-size: 22px;
        line-height: 1.3;
      }

      .controls {
        margin-top: 22px;
        padding: 24px;
        border: 1px solid var(--line);
        border-radius: 26px;
        background: var(--panel);
        backdrop-filter: blur(12px);
        box-shadow: var(--shadow);
      }

      .controls-top {
        display: flex;
        justify-content: space-between;
        gap: 16px;
        align-items: center;
        flex-wrap: wrap;
      }

      .controls-title {
        font-size: 14px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--muted);
      }

      .controls-subtitle {
        margin-top: 6px;
        font-size: 16px;
        color: var(--ink);
      }

      .reset-btn {
        appearance: none;
        border: 1px solid rgba(197, 90, 54, 0.22);
        background: #fff7ee;
        color: var(--accent-deep);
        padding: 10px 14px;
        border-radius: 999px;
        cursor: pointer;
        font-size: 14px;
        transition: 160ms ease;
      }

      .reset-btn:hover {
        transform: translateY(-1px);
        border-color: rgba(197, 90, 54, 0.38);
      }

      .filter-groups {
        display: grid;
        grid-template-columns: 1.2fr 0.8fr 1fr;
        gap: 18px;
        margin-top: 20px;
      }

      .filter-group {
        padding: 16px;
        border-radius: 20px;
        background: rgba(255, 255, 255, 0.48);
        border: 1px solid rgba(122, 103, 77, 0.12);
      }

      .filter-group h2 {
        margin: 0 0 12px;
        font-size: 13px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--muted);
      }

      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }

      .chip {
        appearance: none;
        border: 1px solid transparent;
        background: #f4e5d7;
        color: var(--accent-deep);
        padding: 9px 12px;
        border-radius: 999px;
        font-size: 14px;
        cursor: pointer;
        transition: 140ms ease;
      }

      .chip span {
        display: inline-block;
        margin-left: 6px;
        min-width: 20px;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(143, 63, 38, 0.12);
      }

      .chip:hover {
        transform: translateY(-1px);
        border-color: rgba(197, 90, 54, 0.3);
      }

      .chip.is-active {
        background: var(--accent);
        color: #fff8f0;
      }

      .chip.is-active span {
        background: rgba(255, 248, 240, 0.22);
      }

      .board {
        margin-top: 22px;
        padding: 22px;
        border-radius: 26px;
        background: rgba(255, 251, 245, 0.7);
        border: 1px solid var(--line);
        box-shadow: var(--shadow);
      }

      .board-top {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: 16px;
        flex-wrap: wrap;
        margin-bottom: 14px;
      }

      .board-title {
        margin: 0;
        font-size: 24px;
      }

      .results-meta {
        margin: 0;
        font-size: 15px;
        color: var(--muted);
      }

      .active-filters {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 8px;
      }

      .active-filters:empty {
        display: none;
      }

      .active-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 10px;
        border-radius: 999px;
        background: var(--accent-soft);
        color: var(--accent-deep);
        font-size: 13px;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 18px;
      }

      .card,
      .empty {
        background: var(--panel-strong);
        border: 1px solid rgba(122, 103, 77, 0.14);
        border-radius: 24px;
        padding: 22px;
        box-shadow: 0 14px 36px rgba(66, 49, 31, 0.08);
      }

      .card.is-hidden {
        display: none;
      }

      .card-topline,
      .card-meta,
      .card-footer {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        justify-content: space-between;
        align-items: center;
      }

      .card-topline {
        margin-bottom: 10px;
      }

      .card-meta {
        font-size: 13px;
        color: var(--muted);
      }

      .pill,
      .tag {
        display: inline-flex;
        align-items: center;
        padding: 7px 10px;
        border-radius: 999px;
        font-size: 12px;
      }

      .pill-region {
        background: rgba(33, 64, 75, 0.1);
        color: var(--teal);
      }

      .pill-source {
        background: rgba(197, 90, 54, 0.1);
        color: var(--accent-deep);
      }

      .tag {
        background: #f6ecdf;
        color: var(--accent-deep);
      }

      .card h2 {
        margin: 14px 0 12px;
        font-size: 25px;
        line-height: 1.18;
      }

      .card p {
        margin: 0 0 14px;
        line-height: 1.78;
      }

      .summary-zh {
        font-size: 16px;
        color: #22323b;
      }

      .summary-original {
        font-size: 14px;
        color: #6d7880;
      }

      a {
        color: var(--accent);
        font-weight: 700;
        text-decoration: none;
      }

      a:hover {
        text-decoration: underline;
      }

      .empty {
        font-size: 18px;
        line-height: 1.7;
      }

      @media (max-width: 920px) {
        .filter-groups {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 640px) {
        .shell {
          width: min(100% - 18px, 1180px);
          margin-top: 18px;
        }

        .hero,
        .controls,
        .board {
          padding: 18px;
          border-radius: 22px;
        }

        .card h2 {
          font-size: 22px;
        }

        .grid {
          grid-template-columns: 1fr;
        }
      }
    </style>
  </head>
  <body>
    <main class="shell">
      <section class="hero">
        <div class="eyebrow">Daily AI Watch</div>
        <h1>${escapeHtml(data.title)}</h1>
        <p class="hero-copy">每天抓取更大范围的海内外 AI 资讯源，按关键词筛选，再自动补一版中文摘要，帮助你更快扫完当天值得看的内容。</p>
        <div class="hero-stats">
          <div class="hero-stat">
            <strong>更新时间</strong>
            <span>${escapeHtml(data.dateLabel)}</span>
          </div>
          <div class="hero-stat">
            <strong>抓到资讯</strong>
            <span>${escapeHtml(String(data.total))} 条</span>
          </div>
          <div class="hero-stat">
            <strong>数据源</strong>
            <span>${escapeHtml(String(data.sources.length))} 个</span>
          </div>
        </div>
      </section>

      <section class="controls">
        <div class="controls-top">
          <div>
            <div class="controls-title">智能筛选</div>
            <div class="controls-subtitle">支持按关键词、地区、来源三种维度联动过滤</div>
          </div>
          <button class="reset-btn" type="button" data-reset>清空全部筛选</button>
        </div>

        <div class="filter-groups">
          <section class="filter-group">
            <h2>关键词</h2>
            <div class="chips">${keywordButtons}</div>
          </section>

          <section class="filter-group">
            <h2>地区</h2>
            <div class="chips">${regionButtons}</div>
          </section>

          <section class="filter-group">
            <h2>来源</h2>
            <div class="chips">${sourceButtons}</div>
          </section>
        </div>
      </section>

      <section class="board">
        <div class="board-top">
          <h2 class="board-title">今日资讯</h2>
          <p class="results-meta" data-results>共 ${escapeHtml(String(data.items.length))} 条</p>
        </div>
        <div class="active-filters" data-active-filters></div>
        <div class="grid">
          ${cards}
        </div>
      </section>
    </main>
    <script>
      (() => {
        const chips = Array.from(document.querySelectorAll('[data-filter-type]'));
        const cards = Array.from(document.querySelectorAll('.card'));
        const resetButton = document.querySelector('[data-reset]');
        const results = document.querySelector('[data-results]');
        const activeFilters = document.querySelector('[data-active-filters]');
        const state = {
          keyword: '',
          region: '',
          source: ''
        };

        const regionToKey = {
          '国内': 'domestic',
          '海外': 'international'
        };

        const update = () => {
          let visible = 0;

          cards.forEach((card) => {
            const matchesKeyword = !state.keyword || card.dataset.keyword === state.keyword;
            const matchesRegion = !state.region || card.dataset.region === regionToKey[state.region];
            const matchesSource = !state.source || card.dataset.source === state.source;
            const visibleCard = matchesKeyword && matchesRegion && matchesSource;
            card.classList.toggle('is-hidden', !visibleCard);
            if (visibleCard) {
              visible += 1;
            }
          });

          chips.forEach((chip) => {
            const type = chip.dataset.filterType;
            const value = chip.dataset.filterValue;
            chip.classList.toggle('is-active', Boolean(type && value && state[type] === value));
          });

          if (results) {
            results.textContent = '共 ' + visible + ' 条';
          }

          if (activeFilters) {
            const items = [];
            if (state.keyword) items.push('关键词：' + state.keyword);
            if (state.region) items.push('地区：' + state.region);
            if (state.source) items.push('来源：' + state.source);
            activeFilters.innerHTML = items
              .map((item) => '<span class="active-pill">' + item + '</span>')
              .join('');
          }
        };

        chips.forEach((chip) => {
          chip.addEventListener('click', () => {
            const type = chip.dataset.filterType;
            const value = chip.dataset.filterValue || '';
            if (!type) return;

            state[type] = state[type] === value ? '' : value;
            update();
          });
        });

        if (resetButton) {
          resetButton.addEventListener('click', () => {
            state.keyword = '';
            state.region = '';
            state.source = '';
            update();
          });
        }

        update();
      })();
    </script>
  </body>
</html>`;
}
