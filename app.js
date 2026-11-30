'use strict';

const contentItems = [
  {id: 'CNT-201', title: 'How to choose a reading lamp', cluster: 'Lighting', impressions: 1800, clicks: 18, stage: 'Opportunity', events: ['Sample search opportunity recorded']},
  {id: 'CNT-202', title: 'A guide to small entryway storage', cluster: 'Storage', impressions: 2400, clicks: 43, stage: 'Draft', events: ['Article brief created', 'Draft added to queue']},
  {id: 'CNT-203', title: 'How to clean a ceramic planter', cluster: 'Home care', impressions: 750, clicks: 26, stage: 'Review', events: ['Draft created', 'Editorial review requested']},
];

let contentSelection = contentItems[0].id;
let stageFilter = 'All stages';
const contentStages = ['Opportunity', 'Draft', 'Review', 'Ready'];
const actionsForStage = {
  Opportunity: ['Create brief', 'Draft', 'Brief created and draft work opened'],
  Draft: ['Request review', 'Review', 'Editorial review requested'],
  Review: ['Approve for calendar', 'Ready', 'Approved for the sample calendar'],
};
const formatCount = new Intl.NumberFormat('en-GB');

function renderContent() {
  const visible = contentItems.filter((item) => stageFilter === 'All stages' || item.stage === stageFilter);
  Demo.metrics(contentStages.map((stage) => [stage, contentItems.filter((item) => item.stage === stage).length]));
  Demo.toolbar(Demo.field('Stage', Demo.select(['All stages', ...contentStages], stageFilter, (value) => {
    stageFilter = value;
    contentSelection = contentItems.find((item) => value === 'All stages' || item.stage === value)?.id;
    Demo.notice('');
    renderContent();
  })));
  Demo.table({
    caption: 'Content queue',
    headers: ['Topic', 'Cluster', 'Impressions', 'CTR', 'Stage'],
    rows: visible.map((item) => ({id: item.id, values: [
      item.title, item.cluster, formatCount.format(item.impressions),
      `${(100 * item.clicks / item.impressions).toFixed(1)}%`, Demo.badge(item.stage),
    ]})),
    active: contentSelection,
    onSelect: (id) => { contentSelection = id; Demo.notice(''); renderContent(); },
  });
  const item = contentItems.find((entry) => entry.id === contentSelection);
  if (!item) {
    Demo.detail('Empty queue', Demo.element('p', 'Choose another stage to see more items.'));
    return;
  }

  const controls = [];
  const next = actionsForStage[item.stage];
  if (next) controls.push(Demo.button(next[0], () => moveContent(item, next[1], next[2])));
  if (item.stage === 'Review') controls.push(Demo.button('Return to draft', () => moveContent(item, 'Draft', 'Editor requested revisions'), true));
  const detail = [
    Demo.element('p', `${item.id} · ${item.cluster}`, 'muted'),
    Demo.element('p', `${formatCount.format(item.impressions)} impressions and ${item.clicks} clicks in the sample period.`, 'note'),
  ];
  if (controls.length) detail.push(Demo.actions(...controls));
  Demo.detail(item.title, ...detail, Demo.element('h3', 'Editorial activity'), Demo.timeline(item.events));
}

function moveContent(item, stage, event) {
  item.stage = stage;
  item.events.push(event);
  if (stageFilter !== 'All stages') stageFilter = stage;
  Demo.notice(event);
  renderContent();
}

renderContent();
