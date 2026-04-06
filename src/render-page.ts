import type { DigestData, NewsItem } from "./types";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function serializeForScript(data: DigestData): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function renderDigestPage(data: DigestData): string {
  return `<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate" />
    <meta http-equiv="Pragma" content="no-cache" />
    <meta http-equiv="Expires" content="0" />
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

      * { box-sizing: border-box; }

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

      .controls,
      .board {
        margin-top: 22px;
        padding: 22px;
        border: 1px solid var(--line);
        border-radius: 26px;
        background: var(--panel);
        box-shadow: var(--shadow);
      }

      .controls-top,
      .board-top {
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

      .controls-subtitle,
      .results-meta,
      .sync-status {
        font-size: 15px;
        color: var(--muted);
      }

      .controls-subtitle { margin-top: 6px; }
      .results-meta, .sync-status { margin: 0; }

      .reset-btn {
        appearance: none;
        border: 1px solid rgba(197, 90, 54, 0.22);
        background: #fff7ee;
        color: var(--accent-deep);
        padding: 10px 14px;
        border-radius: 999px;
        cursor: pointer;
        font-size: 14px;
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

      .chips,
      .active-filters {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }

      .chip,
      .active-pill,
      .pill,
      .tag {
        display: inline-flex;
        align-items: center;
        border-radius: 999px;
      }

      .chip {
        appearance: none;
        border: 1px solid transparent;
        background: #f4e5d7;
        color: var(--accent-deep);
        padding: 9px 12px;
        font-size: 14px;
        cursor: pointer;
      }

      .chip span {
        display: inline-block;
        margin-left: 6px;
        min-width: 20px;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(143, 63, 38, 0.12);
      }

      .chip.is-active {
        background: var(--accent);
        color: #fff8f0;
      }

      .chip.is-active span {
        background: rgba(255, 248, 240, 0.22);
      }

      .active-filters { margin-top: 14px; }
      .active-filters:empty { display: none; }

      .active-pill {
        gap: 6px;
        padding: 7px 10px;
        background: var(--accent-soft);
        color: var(--accent-deep);
        font-size: 13px;
      }

      .board-title {
        margin: 0;
        font-size: 24px;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 18px;
        margin-top: 16px;
      }

      .card,
      .empty {
        background: var(--panel-strong);
        border: 1px solid rgba(122, 103, 77, 0.14);
        border-radius: 24px;
        padding: 22px;
        box-shadow: 0 14px 36px rgba(66, 49, 31, 0.08);
      }

      .card.is-hidden { display: none; }

      .card-topline,
      .card-meta,
      .card-footer {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        justify-content: space-between;
        align-items: center;
      }

      .card-topline { margin-bottom: 10px; }
      .card-meta { font-size: 13px; color: var(--muted); }

      .pill, .tag {
        padding: 7px 10px;
        font-size: 12px;
      }

      .pill-region { background: rgba(33, 64, 75, 0.1); color: var(--teal); }
      .pill-source { background: rgba(197, 90, 54, 0.1); color: var(--accent-deep); }
      .tag { background: #f6ecdf; color: var(--accent-deep); }

      .card h2 {
        margin: 14px 0 12px;
        font-size: 25px;
        line-height: 1.18;
      }

      .card p { margin: 0 0 14px; line-height: 1.78; }
      .summary-zh { font-size: 16px; color: #22323b; }
      .summary-original { font-size: 14px; color: #6d7880; }

      a { color: var(--accent); font-weight: 700; text-decoration: none; }
      a:hover { text-decoration: underline; }

      .empty { font-size: 18px; line-height: 1.7; }

      @media (max-width: 920px) {
        .filter-groups { grid-template-columns: 1fr; }
      }

      @media (max-width: 640px) {
        .shell { width: min(100% - 18px, 1180px); margin-top: 18px; }
        .hero, .controls, .board { padding: 18px; border-radius: 22px; }
        .card h2 { font-size: 22px; }
        .grid { grid-template-columns: 1fr; }
      }
    </style>
  </head>
  <body>
    <main class="shell">
      <section class="hero">
        <div class="eyebrow">Daily AI Watch</div>
        <h1 data-title></h1>
        <p class="hero-copy">每天抓取更大范围的海内外 AI 资讯源，按关键词筛选，再自动补一版中文摘要，帮助你更快扫完当天值得看的内容。</p>
        <div class="hero-stats">
          <div class="hero-stat">
            <strong>更新时间</strong>
            <span data-date-label></span>
          </div>
          <div class="hero-stat">
            <strong>抓到资讯</strong>
            <span data-total></span>
          </div>
          <div class="hero-stat">
            <strong>数据源</strong>
            <span data-source-count></span>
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
        <p class="sync-status" data-sync-status>页面已加载，正在检查最新数据...</p>
        <div class="filter-groups">
          <section class="filter-group">
            <h2>关键词</h2>
            <div class="chips" data-keyword-chips></div>
          </section>
          <section class="filter-group">
            <h2>地区</h2>
            <div class="chips" data-region-chips></div>
          </section>
          <section class="filter-group">
            <h2>来源</h2>
            <div class="chips" data-source-chips></div>
          </section>
        </div>
      </section>

      <section class="board">
        <div class="board-top">
          <h2 class="board-title">今日资讯</h2>
          <p class="results-meta" data-results></p>
        </div>
        <div class="active-filters" data-active-filters></div>
        <div class="grid" data-grid></div>
      </section>
    </main>

    <script id="initial-data" type="application/json">${serializeForScript(data)}</script>
    <script>
      (() => {
        const initialData = JSON.parse(document.getElementById('initial-data').textContent);
        const state = { keyword: '', region: '', source: '' };
        let currentData = initialData;

        const els = {
          title: document.querySelector('[data-title]'),
          dateLabel: document.querySelector('[data-date-label]'),
          total: document.querySelector('[data-total]'),
          sourceCount: document.querySelector('[data-source-count]'),
          keywordChips: document.querySelector('[data-keyword-chips]'),
          regionChips: document.querySelector('[data-region-chips]'),
          sourceChips: document.querySelector('[data-source-chips]'),
          results: document.querySelector('[data-results]'),
          activeFilters: document.querySelector('[data-active-filters]'),
          grid: document.querySelector('[data-grid]'),
          syncStatus: document.querySelector('[data-sync-status]'),
          reset: document.querySelector('[data-reset]')
        };

        const escapeHtml = (value) => value
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');

        const regionLabel = (region) => region === 'domestic' ? '国内' : '海外';

        const countMapToEntries = (map) =>
          Array.from(map.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

        const renderChips = (target, entries, type) => {
          target.innerHTML = entries.map(([label, count]) => {
            const active = state[type] === label ? ' is-active' : '';
            return '<button class="chip' + active + '" type="button" data-filter-type="' + type + '" data-filter-value="' + escapeHtml(label) + '">' +
              escapeHtml(label) + ' <span>' + count + '</span></button>';
          }).join('');
        };

        const renderCards = (items) => {
          if (!items.length) {
            els.grid.innerHTML = '<div class="empty">当前筛选条件下没有匹配的资讯。</div>';
            return;
          }

          els.grid.innerHTML = items.map((item) => {
            return '<article class="card">' +
              '<div class="card-topline">' +
              '<span class="pill pill-region">' + regionLabel(item.region) + '</span>' +
              '<span class="pill pill-source">' + escapeHtml(item.source) + '</span>' +
              '</div>' +
              '<div class="card-meta">' +
              '<span>' + escapeHtml(item.publishedAt) + '</span>' +
              '<span>关键词：' + escapeHtml(item.matchedKeyword) + '</span>' +
              '</div>' +
              '<h2>' + escapeHtml(item.title) + '</h2>' +
              '<p class="summary-zh">' + escapeHtml(item.summaryZh) + '</p>' +
              '<p class="summary-original">' + escapeHtml(item.summary) + '</p>' +
              '<div class="card-footer">' +
              '<span class="tag">来源：' + escapeHtml(item.source) + '</span>' +
              '<a href="' + escapeHtml(item.url) + '" target="_blank" rel="noreferrer">查看原文</a>' +
              '</div>' +
              '</article>';
          }).join('');
        };

        const applyFilters = () => {
          const filtered = currentData.items.filter((item) => {
            const matchKeyword = !state.keyword || item.matchedKeyword === state.keyword;
            const matchRegion = !state.region || regionLabel(item.region) === state.region;
            const matchSource = !state.source || item.source === state.source;
            return matchKeyword && matchRegion && matchSource;
          });

          const active = [];
          if (state.keyword) active.push('关键词：' + state.keyword);
          if (state.region) active.push('地区：' + state.region);
          if (state.source) active.push('来源：' + state.source);

          els.results.textContent = '共 ' + filtered.length + ' 条';
          els.activeFilters.innerHTML = active.map((text) => '<span class="active-pill">' + escapeHtml(text) + '</span>').join('');
          renderCards(filtered);
        };

        const render = (data) => {
          currentData = data;
          document.title = data.title;
          els.title.textContent = data.title;
          els.dateLabel.textContent = data.dateLabel;
          els.total.textContent = data.total + ' 条';
          els.sourceCount.textContent = data.sources.length + ' 个';

          const keywordCounts = new Map();
          const regionCounts = new Map();
          const sourceCounts = new Map();

          data.items.forEach((item) => {
            keywordCounts.set(item.matchedKeyword, (keywordCounts.get(item.matchedKeyword) || 0) + 1);
            const region = regionLabel(item.region);
            regionCounts.set(region, (regionCounts.get(region) || 0) + 1);
            sourceCounts.set(item.source, (sourceCounts.get(item.source) || 0) + 1);
          });

          renderChips(els.keywordChips, countMapToEntries(keywordCounts), 'keyword');
          renderChips(els.regionChips, countMapToEntries(regionCounts), 'region');
          renderChips(els.sourceChips, countMapToEntries(sourceCounts), 'source');
          applyFilters();
        };

        document.addEventListener('click', (event) => {
          const chip = event.target.closest('[data-filter-type]');
          if (chip) {
            const type = chip.dataset.filterType;
            const value = chip.dataset.filterValue || '';
            state[type] = state[type] === value ? '' : value;
            render(currentData);
            return;
          }

          if (event.target.closest('[data-reset]')) {
            state.keyword = '';
            state.region = '';
            state.source = '';
            render(currentData);
          }
        });

        const syncLatest = async () => {
          try {
            const response = await fetch('./news.json?ts=' + Date.now(), { cache: 'no-store' });
            if (!response.ok) throw new Error('fetch failed');
            const latest = await response.json();
            render(latest);
            els.syncStatus.textContent = '已同步最新数据';
          } catch {
            render(initialData);
            els.syncStatus.textContent = '未能拉取更新，当前显示的是最近一次构建的数据';
          }
        };

        render(initialData);
        syncLatest();
      })();
    </script>
  </body>
</html>`;
}
