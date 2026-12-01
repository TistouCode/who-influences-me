(async function () {
  // ----- data load -----
  const data = window.GRAPH_DATA
    || await fetch('data.json').then(r => r.json()).catch(() => null);
  if (!data) {
    document.getElementById('stage').innerHTML =
      '<div style="padding:40px;text-align:center;color:var(--text-muted)">Impossible de charger les données. Vérifiez que <code>data.js</code> est présent à côté de <code>index.html</code>.</div>';
    return;
  }

  const svg = d3.select('#graph');
  const stageEl = document.getElementById('stage');
  const tooltipEl = document.getElementById('tooltip');
  const detailsEl = document.getElementById('detailsPanel');
  const loaderEl = document.getElementById('loader');

  const colors = {
    person: 'var(--c-person)', family: 'var(--c-family)', group: 'var(--c-group)',
    state: 'var(--c-state)', institution: 'var(--c-inst)',
    press: 'var(--c-press)', audio: 'var(--c-audio)', tv: 'var(--c-tv)', online: 'var(--c-online)',
  };
  const ownerTypes = new Set(['person', 'family', 'group', 'state', 'institution']);

  // Logo domain map
  const LOGOS = {
    le_monde: 'lemonde.fr', telerama: 'telerama.fr', courrier_int: 'courrierinternational.com',
    la_vie: 'lavie.fr', huffpost: 'huffingtonpost.fr', lobs: 'nouvelobs.com',
    diplo: 'monde-diplomatique.fr', historia: 'historia.fr', hist_civi: 'histoire-et-civilisations.com',
    les_echos: 'lesechos.fr', parisien: 'leparisien.fr', investir: 'investir.lesechos.fr',
    radio_classique: 'radioclassique.fr', challenges: 'challenges.fr', sciences_avenir: 'sciencesetavenir.fr',
    lhistoire: 'lhistoire.fr', paris_match: 'parismatch.com', agefi: 'agefi.fr',
    opinion: 'lopinion.fr', nice_matin: 'nicematin.com', var_matin: 'varmatin.com',
    monaco_matin: 'monacomatin.mc', paris_turf: 'paris-turf.com', france_antilles: 'franceantilles.fr',
    marianne: 'marianne.net', tele7: 'programme-television.org', elle: 'elle.fr',
    franc_tireur: 'franc-tireur.fr', loop_sider: 'loopsider.com', nova: 'nova.fr',
    inrocks: 'lesinrocks.com',
    rfi: 'rfi.fr', france24: 'france24.com', tv5monde: 'tv5monde.com',
    france2: 'france.tv', france3: 'france.tv', france4: 'france.tv', france5: 'france.tv',
    franceinfo: 'francetvinfo.fr', france_inter: 'radiofrance.fr', france_culture: 'radiofrance.fr',
    france_musique: 'radiofrance.fr', france_bleu: 'radiofrance.fr', fip: 'fipradio.fr',
    mouv: 'mouv.fr', lcp: 'lcp.fr', public_senat: 'publicsenat.fr', arte: 'arte.tv',
    figaro: 'lefigaro.fr', figaro_mag: 'lefigaro.fr', gala: 'gala.fr',
    particulier: 'leparticulier.lefigaro.fr', express: 'lexpress.fr', i24: 'i24news.tv',
    voici: 'voici.fr', tele_loisirs: 'programme-tv.net', femme_actuelle: 'femmeactuelle.fr',
    nat_geo: 'nationalgeographic.fr', geo: 'geo.fr', capital: 'capital.fr',
    hbr: 'hbrfrance.fr', liberation: 'liberation.fr', europe1: 'europe1.fr',
    europe2: 'europe2.fr', rfm: 'rfm.fr', jdd: 'lejdd.fr',
    canal_plus: 'canalplus.com', cstar: 'cstar.fr', cnews: 'cnews.fr',
    point_vue: 'pointdevue.fr', le_point: 'lepoint.fr', valeurs: 'valeursactuelles.com',
    slate: 'slate.fr',
    tf1: 'tf1.fr', lci: 'tf1info.fr', tmc: 'tf1.fr', tfx: 'tf1.fr', tf1sf: 'tf1.fr',
    la_tribune: 'latribune.fr', tribune_dim: 'latribune.fr',
    la_provence: 'laprovence.com', corse_matin: 'corsematin.com', brut: 'brut.media',
    bfmtv: 'bfmtv.com', bfm_business: 'bfmtv.com', rmc: 'rmc.bfmtv.com',
    rmc_story: 'rmcbfmplay.com', rmc_dec: 'rmcbfmplay.com',
    m6: 'm6.fr', w9: '6play.fr', '6ter': '6play.fr', gulli: 'gulli.fr',
    fun_radio: 'funradio.fr', rtl: 'rtl.fr', rtl2: 'rtl2.fr',
    madmoizelle: 'madmoizelle.com', numerama: 'numerama.com', frandroid: 'frandroid.com',
    est_rep: 'estrepublicain.fr', dna: 'dna.fr', rl: 'republicain-lorrain.fr',
    vosges: 'vosgesmatin.fr', progres: 'leprogres.fr', dauphine: 'ledauphine.com',
    bien_public: 'bienpublic.com', alsace: 'lalsace.fr', journal_sl: 'lejsl.com',
    populaire: 'lepopulaire.fr', montagne: 'lamontagne.fr', jcentre: 'lejdc.fr',
    yonne: 'lyonne.fr', berry: 'leberry.fr', echo_rep: 'lechorepublicain.fr',
    rep_centre: 'larep.fr', nouvelle_rep: 'lanouvellerepublique.fr', centre_presse: 'centre-presse.fr',
    jhm: 'jhm.fr', lyon_cap: 'lyoncapitale.fr', sud_radio: 'sudradio.fr',
    sud_ouest: 'sudouest.fr', charente: 'charentelibre.fr', eclair: 'sudouest.fr',
    rep_pyrenees: 'larepubliquedespyrenees.fr', dordogne: 'dordognelibre.fr',
    pelerin: 'lepelerin.com', notre_temps: 'notretemps.com', la_croix: 'la-croix.com',
    telegramme: 'letelegramme.fr', tebeo: 'tebeotv.fr', tebesud: 'tebesud.bzh',
    '20min': '20minutes.fr',
    midi_libre: 'midilibre.fr', independant: 'lindependant.fr',
    courrier_picard: 'courrier-picard.fr', nord_eclair: 'nordeclair.fr',
    nord_littoral: 'nordlittoral.fr', est_eclair: 'lest-eclair.fr',
    ardennais: 'lardennais.fr', union: 'lunion.fr', inormandie: 'actu.fr',
    voix_nord: 'lavoixdunord.fr', depeche: 'ladepeche.fr',
    nrj: 'nrj.fr', cherie_fm: 'cheriefm.fr', cherie25: 'cherie25.fr',
    nostalgie: 'nostalgie.fr', rire: 'rireetchansons.fr',
    // Groupes et propriétaires
    lvmh: 'lvmh.com', vivendi: 'vivendi.com', bollore_se: 'bollore.com',
    canal_g: 'canalplus.com', havas: 'havas.com', lhg: 'louishachette.com',
    altice: 'alticefrance.com',
    cma_cgm: 'cma-cgm.com', cma_media: 'cma-cgm.com',
    bouygues_g: 'bouygues.com', tf1_g: 'groupe-tf1.fr',
    m6_g: 'groupem6.fr', bertelsmann: 'bertelsmann.com', rtl_g: 'rtl.com',
    france_tv: 'francetelevisions.fr', radio_france: 'radiofrance.com',
    france_mm: 'francemediasmonde.com', arte_fr: 'arte.tv',
    nrj_g: 'nrjglobal.com', bayard: 'bayard-presse.com',
    prisma: 'prismamedia.com', prisma_group: 'prismamedia.com',
    lagardere_g: 'lagardere.com',
    dassault_g: 'dassault.fr', artemis: 'groupeartemis.com',
    sebdo: 'lepoint.fr', valmonde: 'valeursactuelles.com',
    privinvest: 'privinvest.com', njj: 'niel.fr',
    czech_media: 'czechmediainvest.com', depeche_g: 'ladepeche.fr',
    sud_ouest_g: 'groupe-sudouest.com', telegramme_g: 'letelegramme.fr',
    ebra_g: 'ebra.fr', rossel_g: 'rossel.com', rossel_voix_g: 'lavoixdunord.fr',
    humanoid: 'humanoid.fr', fiducial_g: 'fiducial.fr',
    credit_mutuel: 'creditmutuel.fr',
    le_monde_g: 'lemonde.fr', les_echos_g: 'lesechos.fr',
  };
  const logoUrl = id => LOGOS[id] ? `https://www.google.com/s2/favicons?domain=${LOGOS[id]}&sz=128` : null;

  // ----- prepare nodes & links -----
  const outCount = new Map();
  data.links.forEach(l => outCount.set(l.source, (outCount.get(l.source) || 0) + 1));

  const nodesById = new Map();
  const nodes = data.nodes.map(n => {
    const node = Object.assign({}, n);
    const isMedia = n.type === 'media';
    const count = outCount.get(n.id) || 0;
    node.hasLogo = !!LOGOS[n.id];
    node.radius = isMedia
      ? (node.hasLogo ? 15 : 7)
      : Math.min(30, 12 + Math.sqrt(count) * 3);
    node.color = isMedia ? colors[n.mediaType] : colors[n.type];
    nodesById.set(n.id, node);
    return node;
  });
  const links = data.links
    .filter(l => nodesById.has(l.source) && nodesById.has(l.target))
    .map(l => ({ source: l.source, target: l.target, percent: l.percent, label: l.label, note: l.note }));

  // ----- stats bar -----
  const typeCount = { owner: 0, group: 0, media: 0 };
  nodes.forEach(n => {
    if (n.type === 'media') typeCount.media++;
    else if (n.type === 'group') typeCount.group++;
    else typeCount.owner++;
  });
  document.getElementById('stat-owners').textContent = typeCount.owner;
  document.getElementById('stat-groups').textContent = typeCount.group;
  document.getElementById('stat-media').textContent = typeCount.media;
  document.getElementById('stat-links').textContent = links.length;

  // ----- outgoing map for chain computation -----
  const outgoingMap = new Map();
  const incomingMap = new Map();
  links.forEach(l => {
    const s = l.source, t = l.target;
    if (!outgoingMap.has(s)) outgoingMap.set(s, []);
    outgoingMap.get(s).push({ id: t, link: l });
    if (!incomingMap.has(t)) incomingMap.set(t, []);
    incomingMap.get(t).push({ id: s, link: l });
  });

  function effectiveFrom(startId) {
    const eff = new Map([[startId, 100]]);
    const stack = [startId];
    const seen = new Set();
    while (stack.length) {
      const cur = stack.pop();
      if (seen.has(cur)) continue;
      seen.add(cur);
      const curEff = eff.get(cur);
      for (const { id: next, link } of outgoingMap.get(cur) || []) {
        const pct = link.percent != null ? link.percent : 100;
        const v = curEff * pct / 100;
        if (!eff.has(next) || eff.get(next) < v) {
          eff.set(next, v);
          seen.delete(next);
          stack.push(next);
        }
      }
    }
    return eff;
  }

  // Compute "top-5 concentration": share of media controlled (>=10% effective) by top-5 private owners
  function computeConcentration() {
    const topOwners = ['arnault', 'bollore_p', 'drahi', 'niel', 'saade'];
    const controlled = new Set();
    topOwners.forEach(id => {
      const eff = effectiveFrom(id);
      for (const [nid, v] of eff) {
        const n = nodesById.get(nid);
        if (n && n.type === 'media' && v >= 10) controlled.add(nid);
      }
    });
    return controlled.size;
  }
  const concentration = computeConcentration();
  document.getElementById('stat-concentration').textContent = concentration;

  // ----- SVG setup -----
  const defs = svg.append('defs');
  defs.append('marker')
    .attr('id', 'arrow')
    .attr('viewBox', '0 -5 10 10')
    .attr('refX', 9)
    .attr('refY', 0)
    .attr('markerWidth', 5)
    .attr('markerHeight', 5)
    .attr('orient', 'auto')
    .append('path')
    .attr('d', 'M0,-4L8,0L0,4')
    .attr('fill', 'var(--text-muted)')
    .attr('opacity', 0.45);

  const g = svg.append('g');
  const linkGroup = g.append('g').attr('class', 'links');
  const nodeGroup = g.append('g').attr('class', 'nodes');

  const zoom = d3.zoom()
    .scaleExtent([0.1, 5])
    .on('zoom', (e) => {
      g.attr('transform', e.transform);
      // Adjust label visibility by zoom
      linkGroup.selectAll('text.link-label').style('opacity', e.transform.k < 0.6 ? 0 : 1);
    });
  svg.call(zoom);

  function size() {
    const { width, height } = stageEl.getBoundingClientRect();
    svg.attr('viewBox', [0, 0, width, height]);
    return { width, height };
  }
  let { width, height } = size();

  // ----- force simulation -----
  const simulation = d3.forceSimulation(nodes)
    .force('link', d3.forceLink(links).id(d => d.id)
      .distance(l => (nodesById.get(l.target.id || l.target)?.type === 'media' ? 80 : 180))
      .strength(0.35))
    .force('charge', d3.forceManyBody()
      .strength(d => d.type === 'media' ? -220 : -700)
      .distanceMax(1200))
    .force('center', d3.forceCenter(width / 2, height / 2))
    .force('collide', d3.forceCollide().radius(d => d.radius + 16).strength(0.95))
    .force('x', d3.forceX(width / 2).strength(0.01))
    .force('y', d3.forceY(height / 2).strength(0.01));

  const linkSel = linkGroup.selectAll('path.link')
    .data(links)
    .enter()
    .append('path')
    .attr('class', 'link')
    .attr('stroke-width', d => d.percent ? Math.max(0.6, Math.sqrt(d.percent) / 4) : 0.8)
    .attr('marker-end', 'url(#arrow)');

  const linkLabelSel = linkGroup.selectAll('text.link-label')
    .data(links)
    .enter()
    .append('text')
    .attr('class', 'link-label')
    .attr('text-anchor', 'middle')
    .attr('dy', -2)
    .text(d => d.percent != null ? `${formatPct(d.percent)}` : (d.label || ''));

  const nodeSel = nodeGroup.selectAll('g.node')
    .data(nodes)
    .enter()
    .append('g')
    .attr('class', d => `node ${d.type === 'media' ? 'media' : 'owner'}`)
    .call(drag(simulation))
    .on('mouseover', (e, d) => showTooltip(e, d))
    .on('mousemove', (e) => positionTooltip(e))
    .on('mouseout', hideTooltip)
    .on('click', (e, d) => { e.stopPropagation(); select(d); });

  nodeSel.each(function (d) {
    const el = d3.select(this);
    const logo = logoUrl(d.id);
    if (d.type === 'media') {
      el.append('rect')
        .attr('class', 'bg')
        .attr('x', -d.radius).attr('y', -d.radius)
        .attr('width', d.radius * 2).attr('height', d.radius * 2)
        .attr('rx', 3)
        .attr('fill', d.color);
      if (logo) addLogoImage(el, d, logo, 'rect');
    } else {
      el.append('circle')
        .attr('class', 'bg')
        .attr('r', d.radius)
        .attr('fill', d.color);
      if (logo) addLogoImage(el, d, logo, 'circle');
    }
  });

  nodeSel.append('text')
    .attr('dy', d => d.radius + 12)
    .attr('text-anchor', 'middle')
    .text(d => d.label);

  function addLogoImage(el, d, url, shape) {
    const pad = 2;
    const size = (d.radius - pad) * 2;
    const clipId = `clip-${String(d.id).replace(/[^a-z0-9_-]/gi, '')}`;
    const clip = defs.append('clipPath').attr('id', clipId);
    if (shape === 'circle') clip.append('circle').attr('r', d.radius - pad);
    else clip.append('rect').attr('x', -(d.radius - pad)).attr('y', -(d.radius - pad))
        .attr('width', size).attr('height', size).attr('rx', 2);

    const bg = el.append(shape === 'circle' ? 'circle' : 'rect')
      .attr('class', 'logo-bg').attr('fill', '#fff');
    if (shape === 'circle') bg.attr('r', d.radius - pad);
    else bg.attr('x', -(d.radius - pad)).attr('y', -(d.radius - pad))
      .attr('width', size).attr('height', size).attr('rx', 2);

    const img = el.append('image')
      .attr('href', url)
      .attr('x', -(d.radius - pad)).attr('y', -(d.radius - pad))
      .attr('width', size).attr('height', size)
      .attr('preserveAspectRatio', 'xMidYMid meet')
      .attr('clip-path', `url(#${clipId})`)
      .attr('pointer-events', 'none');
    img.node().addEventListener('error', () => { img.remove(); bg.remove(); }, { once: true });
  }

  svg.on('click', () => clearSelection());

  // ----- ticks: curved links -----
  simulation.on('tick', () => {
    linkSel.attr('d', d => {
      const dx = d.target.x - d.source.x;
      const dy = d.target.y - d.source.y;
      const dr = Math.sqrt(dx * dx + dy * dy) * 2.5;
      // compute edge point so arrow ends at target border
      const tx = d.target.x, ty = d.target.y;
      const angle = Math.atan2(dy, dx);
      const r = (d.target.radius || 6) + 3;
      const ex = tx - Math.cos(angle) * r;
      const ey = ty - Math.sin(angle) * r;
      return `M${d.source.x},${d.source.y}A${dr},${dr} 0 0,1 ${ex},${ey}`;
    });
    linkLabelSel
      .attr('x', d => (d.source.x + d.target.x) / 2)
      .attr('y', d => (d.source.y + d.target.y) / 2);
    nodeSel.attr('transform', d => `translate(${d.x},${d.y})`);
  });

  function drag(sim) {
    return d3.drag()
      .on('start', (e, d) => { if (!e.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
      .on('drag', (e, d) => { d.fx = e.x; d.fy = e.y; })
      .on('end', (e, d) => { if (!e.active) sim.alphaTarget(0); d.fx = null; d.fy = null; });
  }

  // ----- tooltip -----
  function typeLabel(d) {
    if (d.type === 'media') return ({ press: 'Presse écrite', audio: 'Radio', tv: 'Audiovisuel', online: 'En ligne' })[d.mediaType] || 'Média';
    return ({ person: 'Personne', family: 'Famille', group: 'Groupe', state: 'État', institution: 'Institution' })[d.type] || d.type;
  }
  function formatPct(n) {
    if (n == null) return '—';
    return (n >= 10 || n === 0) ? `${Math.round(n)} %` : `${(+n).toFixed(1).replace('.', ',')} %`;
  }
  function showTooltip(e, d) {
    const relCount = outCount.get(d.id) || 0;
    const subtitle = `${typeLabel(d)}${relCount ? ` · ${relCount} média${relCount > 1 ? 's' : ''}` : ''}`;
    const rank = d.rank ? ` · Fortune Challenges #${d.rank}` : '';
    const foreign = d.foreign ? ' · étranger' : '';
    tooltipEl.innerHTML = `<strong>${d.label}</strong><span class="meta">${subtitle}${rank}${foreign}</span>`;
    tooltipEl.classList.add('show');
    positionTooltip(e);
  }
  function positionTooltip(e) {
    const r = stageEl.getBoundingClientRect();
    tooltipEl.style.left = (e.clientX - r.left) + 'px';
    tooltipEl.style.top = (e.clientY - r.top - 10) + 'px';
  }
  function hideTooltip() { tooltipEl.classList.remove('show'); }

  // ----- selection -----
  function connectedTo(nodeId) {
    const visited = new Set([nodeId]);
    const visitedLinks = new Set();
    const walk = (id, map) => {
      (map.get(id) || []).forEach(({ id: next, link }) => {
        visitedLinks.add(link);
        if (!visited.has(next)) { visited.add(next); walk(next, map); }
      });
    };
    walk(nodeId, outgoingMap);
    walk(nodeId, incomingMap);
    return { nodes: visited, links: visitedLinks };
  }

  const bannerEl = document.getElementById('selectionBanner');
  const bannerTextEl = document.getElementById('selectionText');
  document.getElementById('selectionClose').addEventListener('click', clearSelection);

  function select(d) {
    const { nodes: keep, links: keepLinks } = connectedTo(d.id);
    nodeSel.classed('dim', n => !keep.has(n.id));
    nodeSel.classed('selected', n => n.id === d.id);
    linkSel.classed('dim', l => !keepLinks.has(l));
    linkSel.classed('highlight', l => keepLinks.has(l));
    linkLabelSel.classed('dim', l => !keepLinks.has(l));
    linkLabelSel.classed('highlight', l => keepLinks.has(l));

    bannerEl.hidden = false;
    bannerTextEl.innerHTML = `Focus sur <strong>${d.label}</strong> — ${keep.size - 1} entités liées.`;
    renderDetails(d, keep);
  }

  function clearSelection() {
    nodeSel.classed('dim', false).classed('selected', false);
    linkSel.classed('dim', false).classed('highlight', false);
    linkLabelSel.classed('dim', false).classed('highlight', false);
    bannerEl.hidden = true;
    detailsEl.innerHTML = '<h3 class="panel-title">Détails</h3><p class="hint">Sélectionnez un nœud pour voir son réseau capitalistique et le détail de ses parts.</p>';
  }

  function renderDetails(d, keep) {
    const direct = links.filter(l => l.source.id === d.id || l.source === d.id);
    const incoming = links.filter(l => l.target.id === d.id || l.target === d.id);
    const eff = effectiveFrom(d.id);
    const mediaWithPct = Array.from(keep)
      .map(id => nodesById.get(id))
      .filter(n => n && n.type === 'media' && n.id !== d.id && eff.get(n.id) != null)
      .map(n => ({ node: n, pct: eff.get(n.id) }))
      .sort((a, b) => b.pct - a.pct);

    const tags = [];
    tags.push(`<span class="tag">${typeLabel(d)}</span>`);
    if (d.rank) tags.push(`<span class="tag">Challenges #${d.rank}</span>`);
    if (d.foreign) tags.push(`<span class="tag">Milliardaire étranger</span>`);

    const linkLine = (l, side) => {
      const otherId = side === 'down' ? (l.target.id || l.target) : (l.source.id || l.source);
      const other = nodesById.get(otherId);
      const pct = l.percent != null
        ? `<span class="pill">${formatPct(l.percent)}</span>`
        : (l.label ? `<span class="pill">${l.label}</span>` : '<span class="pill">—</span>');
      const noteTitle = l.note ? ` title="${escapeAttr(l.note)}"` : '';
      return `<li${noteTitle}><a href="#" data-id="${other.id}">${other.label}</a> ${pct}</li>`;
    };

    const mediaLine = ({ node: n, pct }) => `
      <li>
        <a href="#" data-id="${n.id}">${n.label}</a>
        <span class="pill chip-${n.mediaType}" style="color:var(--c-${n.mediaType});border-color:currentColor">${formatPct(pct)}</span>
      </li>`;

    detailsEl.innerHTML = `
      <h3 class="detail-title">${d.label}</h3>
      <div class="detail-sub">${tags.join('')}</div>
      ${incoming.length ? `<span class="sect-h">Détenu par</span><ul class="d-list">${incoming.map(l => linkLine(l, 'up')).join('')}</ul>` : ''}
      ${direct.length ? `<span class="sect-h">Détient directement</span><ul class="d-list">${direct.map(l => linkLine(l, 'down')).join('')}</ul>` : ''}
      ${mediaWithPct.length ? `<span class="sect-h">Médias contrôlés (${mediaWithPct.length}) — part effective</span><ul class="d-list">${mediaWithPct.map(mediaLine).join('')}</ul>` : ''}
    `;
    detailsEl.querySelectorAll('a[data-id]').forEach(a => {
      a.addEventListener('click', ev => {
        ev.preventDefault();
        const target = nodesById.get(a.dataset.id);
        if (target) select(target);
      });
    });
  }

  function escapeAttr(s) { return String(s).replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

  // ----- filters -----
  function applyFilters() {
    const activeMedia = new Set([...document.querySelectorAll('#mediaFilters input:checked')].map(i => i.value));
    const activeOwners = new Set([...document.querySelectorAll('#ownerFilters input:checked')].map(i => i.value));
    const q = document.getElementById('search').value.trim().toLowerCase();
    const visibleIds = new Set();
    nodes.forEach(d => {
      let show = true;
      if (d.type === 'media' && !activeMedia.has(d.mediaType)) show = false;
      if (ownerTypes.has(d.type) && !activeOwners.has(d.type)) show = false;
      if (q && !d.label.toLowerCase().includes(q)) show = false;
      if (show) visibleIds.add(d.id);
    });
    nodeSel.style('display', d => visibleIds.has(d.id) ? null : 'none');
    linkSel.style('display', l => (visibleIds.has(l.source.id || l.source) && visibleIds.has(l.target.id || l.target)) ? null : 'none');
    linkLabelSel.style('display', l => (visibleIds.has(l.source.id || l.source) && visibleIds.has(l.target.id || l.target)) ? null : 'none');
  }
  document.querySelectorAll('#mediaFilters input, #ownerFilters input').forEach(i => i.addEventListener('change', applyFilters));

  // ----- search with autocomplete -----
  const searchInput = document.getElementById('search');
  const searchResultsEl = document.getElementById('searchResults');
  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    applyFilters();
    if (!q) { searchResultsEl.innerHTML = ''; return; }
    const matches = nodes.filter(n => n.label.toLowerCase().includes(q)).slice(0, 8);
    searchResultsEl.innerHTML = matches.map(n =>
      `<div class="result" data-id="${n.id}"><span>${n.label}</span><span class="r-type">${typeLabel(n)}</span></div>`
    ).join('');
    searchResultsEl.querySelectorAll('.result').forEach(el => {
      el.addEventListener('click', () => {
        const n = nodesById.get(el.dataset.id);
        if (n) { select(n); searchInput.value = n.label; searchResultsEl.innerHTML = ''; }
      });
    });
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    document.querySelectorAll('#mediaFilters input, #ownerFilters input').forEach(i => i.checked = true);
    searchInput.value = '';
    searchResultsEl.innerHTML = '';
    applyFilters();
    clearSelection();
    fitToView();
  });

  // ----- zoom controls -----
  document.getElementById('zoomIn').addEventListener('click', () => svg.transition().call(zoom.scaleBy, 1.3));
  document.getElementById('zoomOut').addEventListener('click', () => svg.transition().call(zoom.scaleBy, 1 / 1.3));
  document.getElementById('zoomFit').addEventListener('click', fitToView);

  function fitToView() {
    const b = g.node().getBBox();
    if (!b.width || !b.height) return;
    const { width: w, height: h } = stageEl.getBoundingClientRect();
    const scale = Math.min(w / b.width, h / b.height) * 0.88;
    const tx = w / 2 - scale * (b.x + b.width / 2);
    const ty = h / 2 - scale * (b.y + b.height / 2);
    svg.transition().duration(500).call(zoom.transform, d3.zoomIdentity.translate(tx, ty).scale(scale));
  }

  window.addEventListener('resize', () => {
    const s = size();
    width = s.width; height = s.height;
    simulation.force('center', d3.forceCenter(width / 2, height / 2));
    simulation.alpha(0.3).restart();
  });

  // ----- theme -----
  const themeBtn = document.getElementById('themeBtn');
  const applyTheme = (t) => {
    document.body.dataset.theme = t;
    localStorage.setItem('wiq-theme', t);
  };
  const savedTheme = localStorage.getItem('wiq-theme');
  if (savedTheme) applyTheme(savedTheme);
  themeBtn.addEventListener('click', () => applyTheme(document.body.dataset.theme === 'dark' ? 'light' : 'dark'));

  // ----- tabs -----
  function switchView(view) {
    document.querySelectorAll('.tab').forEach(b =>
      b.classList.toggle('active', b.dataset.view === view));
    document.getElementById('stage').style.display = view === 'graph' ? '' : 'none';
    document.getElementById('listView').hidden = view !== 'list';
    document.getElementById('sourcesView').hidden = view !== 'sources';
    const legalView = document.getElementById('legalView');
    if (legalView) legalView.hidden = view !== 'legal';
    document.querySelector('.sidebar').style.display = view === 'graph' ? '' : 'none';
    document.querySelector('.layout').style.gridTemplateColumns =
      view === 'graph' ? '320px 1fr' : '1fr';
    if (view === 'list') renderList();
    if (view === 'legal' || view === 'sources') {
      const target = view === 'legal' ? legalView : document.getElementById('sourcesView');
      if (target) target.scrollTop = 0;
    }
  }
  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });
  document.querySelectorAll('.footer-link').forEach(a => {
    a.addEventListener('click', e => { e.preventDefault(); switchView(a.dataset.view); });
  });

  // ----- list view -----
  let listSort = { key: 'owner', dir: 1 };
  function listRows() {
    return links.map(l => {
      const s = nodesById.get(l.source.id || l.source);
      const t = nodesById.get(l.target.id || l.target);
      return {
        owner: s?.label || '', ownerType: s ? typeLabel(s) : '',
        media: t?.label || '', mediaType: t ? typeLabel(t) : '',
        percent: l.percent != null ? l.percent : null,
        label: l.label || '', note: l.note || '', raw: l,
      };
    });
  }
  function renderList() {
    const q = document.getElementById('listSearch').value.trim().toLowerCase();
    let rows = listRows().filter(r =>
      !q || r.owner.toLowerCase().includes(q) || r.media.toLowerCase().includes(q)
    );
    rows.sort((a, b) => {
      const va = a[listSort.key], vb = b[listSort.key];
      if (va == null && vb == null) return 0;
      if (va == null) return 1 * listSort.dir;
      if (vb == null) return -1 * listSort.dir;
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * listSort.dir;
      return String(va).localeCompare(String(vb), 'fr') * listSort.dir;
    });
    document.getElementById('listCount').textContent = `${rows.length} relation${rows.length > 1 ? 's' : ''}`;
    const tbody = document.querySelector('#listTable tbody');
    tbody.innerHTML = rows.map(r => `
      <tr>
        <td><strong>${r.owner}</strong></td>
        <td><span class="pill">${r.ownerType}</span></td>
        <td>${r.media}</td>
        <td><span class="pill">${r.mediaType}</span></td>
        <td class="num">${r.percent != null ? formatPct(r.percent) : (r.label || '—')}</td>
        <td style="color:var(--text-muted);font-size:12px">${r.note || ''}</td>
      </tr>`).join('');
  }
  document.querySelectorAll('#listTable th').forEach(th => {
    if (!th.dataset.sort) return;
    th.addEventListener('click', () => {
      const k = th.dataset.sort;
      if (listSort.key === k) listSort.dir *= -1; else { listSort.key = k; listSort.dir = 1; }
      renderList();
    });
  });
  document.getElementById('listSearch').addEventListener('input', renderList);

  // ----- sources view: populate changelog -----
  const changelogEl = document.getElementById('verifiedChanges');
  if (changelogEl && data.meta?.verifiedChanges) {
    changelogEl.innerHTML = data.meta.verifiedChanges.map(c => `<li>${c}</li>`).join('');
  }

  // ----- donate modal -----
  // CONFIG : passe DONATE.enabled à true une fois une structure légale en place
  // (association loi 1901, microentreprise ou plateforme type HelloAsso),
  // puis remplace les placeholders par tes vrais comptes.
  const DONATE = {
    enabled: false,
    paypalUser: 'VOTRE_PSEUDO_PAYPAL',
    kofiUser:   'VOTRE_PSEUDO_KOFI',
    stripeUrl:  'https://donate.stripe.com/VOTRE_LIEN_STRIPE',
  };

  const donateBtn = document.getElementById('donateBtn');
  const donateModal = document.getElementById('donateModal');

  if (!DONATE.enabled) {
    if (donateBtn) donateBtn.style.display = 'none';
    if (donateModal) donateModal.remove();
  } else {
    const customAmount = document.getElementById('customAmount');
    let selectedAmount = 10;
    const openDonate = () => { donateModal.hidden = false; updatePayLinks(); };
    const closeDonate = () => { donateModal.hidden = true; };
    donateBtn.addEventListener('click', openDonate);
    donateModal.addEventListener('click', e => { if (e.target.dataset.close) closeDonate(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !donateModal.hidden) closeDonate(); });
    document.querySelectorAll('.amount').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.amount').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedAmount = +btn.dataset.amount;
        customAmount.value = '';
        updatePayLinks();
      });
    });
    customAmount.addEventListener('input', () => {
      const v = parseFloat(customAmount.value);
      if (v > 0) {
        selectedAmount = v;
        document.querySelectorAll('.amount').forEach(b => b.classList.remove('selected'));
        updatePayLinks();
      }
    });
    function updatePayLinks() {
      const amt = Math.max(1, Math.round(selectedAmount || 10));
      document.getElementById('paypalBtn').href = `https://www.paypal.com/paypalme/${DONATE.paypalUser}/${amt}EUR`;
      document.getElementById('kofiBtn').href   = `https://ko-fi.com/${DONATE.kofiUser}`;
      document.getElementById('stripeBtn').href = DONATE.stripeUrl;
    }
  }

  // ----- fit on simulation end + hide loader -----
  let settled = false;
  simulation.on('end', () => {
    if (settled) return; settled = true;
    fitToView();
  });
  // Also fit on a timer in case simulation runs long
  setTimeout(() => { if (!settled) { settled = true; fitToView(); } }, 2500);
  setTimeout(() => loaderEl.classList.add('hide'), 600);
  setTimeout(() => loaderEl.style.display = 'none', 1200);
})();
