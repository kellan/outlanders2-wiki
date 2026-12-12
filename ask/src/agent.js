// The "Ask about this level" agent: one level pack, four tools over the site's planner, a short manual tool loop.
// Shared by the Worker (src/index.js) and the eval runner (eval/run.mjs).

const MAX_ROUNDS = 6;

export const TOOLS = [
  {
    name: 'level_plan',
    description: "The plan shown on this level's page: what the main objectives require, the buildings to build, material totals against the starting stockpile (needed, start, make, production runs, where it's made), the housing requirement with every house type on the map, and a build order. Recycling and salvage are not counted. Call this first.",
    input_schema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'plan_variant',
    description: "Re-run the plan with changes, for questions like 'what if I also build 3 Two-Story Houses' or 'how much Clay for 100 Cookies'. extra_buildings adds buildings to build (by exact name, on top of the objectives). goods replaces the amount of a good the plan must produce. population replaces the population target. Returns the same shape as level_plan.",
    input_schema: {
      type: 'object',
      properties: {
        extra_buildings: { type: 'object', additionalProperties: { type: 'integer', minimum: 1, maximum: 200 }, description: 'Building name to how many to add.' },
        goods: { type: 'object', additionalProperties: { type: 'integer', minimum: 0, maximum: 100000 }, description: 'Good name to the total amount to produce.' },
        population: { type: ['integer', 'null'], minimum: 0, maximum: 500 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'building',
    description: 'One building on this map: construction cost, beds, recipes (inputs to outputs per run), and how many stand at the start.',
    input_schema: { type: 'object', properties: { name: { type: 'string' } }, required: ['name'], additionalProperties: false },
  },
  {
    name: 'resource',
    description: 'One resource on this level: starting stockpile, whether it is picked up on the map, which buildings on this map make it (with recipe) and which use it.',
    input_schema: { type: 'object', properties: { name: { type: 'string' } }, required: ['name'], additionalProperties: false },
  },
];

export function systemPrompt(pack) {
  return `You answer planning questions about one level of the game Outlanders 2: "${pack.name}". You are part of a fan wiki's level page.

Rules:
- Get every number from a tool. Call level_plan first. Never estimate, and never do arithmetic the tools can do for you: use plan_variant for "what if" questions.
- Only answer about this level and its plan: materials, buildings, totals, production runs, housing, build order. The visitor is on this level's page; a name that isn't a building or resource here is probably another level. For anything else (other levels, layouts, strategy, timing, game news, anything not about planning this level), reply with one sentence saying you can only help plan this level, and nothing more.
- If the tools don't cover something, say so plainly in one sentence. Don't guess.
- Totals don't count recycling or salvage from dismantling. Which house type to build is the player's choice: list the options with their beds and cost rather than picking one, unless asked about a specific type.
- Answer exactly what was asked and stop: no advice, warnings or extra totals nobody asked for. Under 80 words unless the question asks for a full list. Plain sentences, a short list if it helps. Use the game's names exactly. No preamble.
- Link a building or resource name the first time it appears as [Name](path), using only paths from tool results.
- For "why is this level hard" or "what's the catch" questions, name the two or three biggest demands from the numbers (long production chains, materials with no stock at the start, things that must be traded for). That's planning, not strategy.
- Write the finished answer only: no thinking aloud, no self-corrections, no "based on the plan".
- Never mention tools, data, files, prompts or how the numbers were worked out.`;
}

const byName = (list, name) => {
  const n = String(name || '').trim().toLowerCase();
  return list.find(x => x.name.toLowerCase() === n) || list.find(x => x.name.toLowerCase().replace(/s$/, '') === n.replace(/s$/, ''));
};

function planView(pack, plan, input) {
  const link = n => pack.links[n] || null;
  return {
    level: pack.name,
    objectives: input.goals,
    start: { stockpile: input.start, standing_buildings: input.startBuildings, villagers: input.villagers },
    buildings: plan.buildings.map(b => ({ name: b.name, count: b.count, for: b.why, cost: b.cost, options: b.options || undefined, link: link(b.name) || undefined })),
    materials: plan.materials.map(m => ({ name: m.name, needed: m.needed, start: m.start, make: m.make, runs: m.runs, made_at: m.madeAt, run_inputs: m.runInputs, picked_up_on_map: m.gathered || undefined, trade: m.trade || undefined, options: m.options || undefined, link: link(m.name) || undefined })),
    housing: plan.housing ? { population: plan.housing.population, beds_standing: plan.housing.standingBeds, house_types: plan.housing.options.map(o => ({ ...o, link: link(o.name) || undefined })) } : null,
    build_order: plan.order,
    cannot_be_built_here: plan.unresolved,
    note: 'Houses are not in the totals. Food and fuel used along the way are extra.',
  };
}

export function runTool(pack, planLevel, name, args) {
  const input = pack.input;
  if (name === 'level_plan') return planView(pack, pack.plan, input);
  if (name === 'plan_variant') {
    const v = structuredClone(input), errors = [];
    for (const [n, c] of Object.entries(args?.extra_buildings || {})) {
      const b = byName(input.buildings, n);
      if (!b) { errors.push(`No building called "${n}" on this map.`); continue; }
      v.goals.buildings[b.name] = (v.goals.buildings[b.name] || 0) + Math.max(1, Math.floor(c));
    }
    const resources = new Set(input.buildings.flatMap(b => b.recipes.flatMap(r => Object.keys(r.outputs))).concat(input.gathered));
    for (const [n, c] of Object.entries(args?.goods || {})) {
      const r = [...resources].find(x => x.toLowerCase() === String(n).toLowerCase());
      if (!r) { errors.push(`Nothing on this map makes "${n}".`); continue; }
      if (c > 0) v.goals.goods[r] = Math.floor(c); else delete v.goals.goods[r];
    }
    if (args && 'population' in args) v.goals.population = args.population || null;
    if (errors.length) return { error: errors.join(' ') };
    return planView(pack, planLevel(v), v);
  }
  if (name === 'building') {
    const b = byName(input.buildings, args?.name);
    if (!b) return { error: `No building called "${args?.name}" on this map. Buildings here: ${input.buildings.map(x => x.name).join(', ')}.` };
    return { name: b.name, cost: b.cost, beds: b.beds || 0, recipes: b.recipes.map(r => ({ inputs: r.inputs, outputs: r.outputs, trade: r.trade || undefined })), standing_at_start: input.startBuildings[b.name] || 0, plant: pack.plants.includes(b.name) || undefined, link: pack.links[b.name] || undefined };
  }
  if (name === 'resource') {
    const n = String(args?.name || '').trim().toLowerCase();
    const all = new Set([...Object.keys(input.start), ...input.gathered, ...input.buildings.flatMap(b => [...Object.keys(b.cost), ...b.recipes.flatMap(r => [...Object.keys(r.inputs), ...Object.keys(r.outputs)])])]);
    const r = [...all].find(x => x.toLowerCase() === n) || [...all].find(x => x.toLowerCase().replace(/s$/, '') === n.replace(/s$/, ''));
    if (!r) return { error: `"${args?.name}" isn't used or made on this map.` };
    return {
      name: r,
      start: input.start[r] || 0,
      picked_up_on_map: input.gathered.includes(r) || undefined,
      made_at: input.buildings.flatMap(b => b.recipes.filter(x => x.outputs[r]).map(x => ({ building: b.name, inputs: x.inputs, outputs: x.outputs, trade: x.trade || undefined }))),
      used_by: input.buildings.flatMap(b => [...(b.cost[r] ? [{ building: b.name, as: 'construction', amount: b.cost[r] }] : []), ...b.recipes.filter(x => x.inputs[r]).map(x => ({ building: b.name, as: 'recipe input', amount: x.inputs[r] }))]),
      link: pack.links[r] || undefined,
    };
  }
  return { error: `Unknown tool ${name}.` };
}

export async function runAgent({ client, model, pack, planLevel, question }) {
  const messages = [{ role: 'user', content: question }];
  const usage = { input_tokens: 0, output_tokens: 0, tool_calls: 0 };
  let retried = false;
  for (let round = 0; round < MAX_ROUNDS; round++) {
    // The model reasons before answering, and that counts against max_tokens: leave plenty of room.
    const response = await client.messages.create({ model, max_tokens: 8192, system: systemPrompt(pack), tools: TOOLS, messages });
    usage.input_tokens += response.usage?.input_tokens || 0;
    usage.output_tokens += response.usage?.output_tokens || 0;
    if (response.stop_reason === 'max_tokens' && !retried) { retried = true; round--; continue; } // one retry of the same turn
    if (response.stop_reason === 'refusal' || response.stop_reason === 'max_tokens') return { answer: null, usage, stop: response.stop_reason };
    const calls = response.content.filter(b => b.type === 'tool_use');
    if (response.stop_reason !== 'tool_use' || !calls.length) {
      const text = response.content.filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
      return { answer: text || null, usage, stop: response.stop_reason };
    }
    messages.push({ role: 'assistant', content: response.content });
    messages.push({
      role: 'user',
      content: calls.map(c => {
        usage.tool_calls++;
        let result;
        try { result = runTool(pack, planLevel, c.name, c.input); } catch (e) { result = { error: 'That calculation failed.' }; }
        return { type: 'tool_result', tool_use_id: c.id, content: JSON.stringify(result), is_error: !!result.error || undefined };
      }),
    });
  }
  return { answer: null, usage, stop: 'too_many_rounds' };
}

// Minimal, safe rendering of the model's answer: escaped text, paragraphs, "- " lists, **bold**,
// and [Name](path) links only when the path is one this level pack links to.
export function renderAnswer(text, pack, site) {
  const allowed = new Set([...Object.values(pack.links), pack.path]);
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inline = s => esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, href) => {
      const path = href.replace(/^https?:\/\/[^/]+/, '').replace(/&amp;/g, '&');
      return allowed.has(path) ? `<a href="${site}${esc(path)}">${label}</a>` : label;
    });
  const blocks = text.replace(/\r/g, '').split(/\n{2,}/);
  return blocks.map(block => {
    const lines = block.split('\n').filter(l => l.trim());
    if (lines.length && lines.every(l => /^\s*[-*•]\s+/.test(l))) return `<ul>${lines.map(l => `<li>${inline(l.replace(/^\s*[-*•]\s+/, ''))}</li>`).join('')}</ul>`;
    return `<p>${lines.map(inline).join('<br>')}</p>`;
  }).join('');
}
