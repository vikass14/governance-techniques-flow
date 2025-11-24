import React, { useCallback } from "react";
import ReactFlow, {
  useNodesState,
  useEdgesState,
  Background,
  Controls,
  MarkerType,
} from "reactflow";
import "reactflow/dist/style.css";

// Config for each technique row in the table
const techniqueConfigs = {
  deepClustering: {
    baseId: "deepClustering",
    rowLabel: "Operational – Deep Clustering (Autoencoder-Based)",
    owners: `
AGS – Youth Diversion / GISC / PULSE,
GYDP providers,
Probation Service (YPP),
Oberstown CDC,
Tusla – Special Care,
Frontline practitioners (standardised tools),
Research bodies (self-report surveys).
`.trim(),
    inputs: `
From Youth Diversion Programme / PULSE / GSAS: cautions (suitable/unsuitable), offence types, incident location, local antisocial behaviour trends, history of criminal/antisocial activity & victimisation (incl. self-report), demographics, parent/guardian details, project referrals, service interaction, substance misuse.

From GYDPs: participant history of offending & victimisation, demographics, socio-economic & accommodation info, school attendance, family & peer relationships, youth behaviour and engagement in interventions, attitudes to crime, development & wellbeing, health/leisure, referrals & service interaction, substance misuse, local crime/ASB trends.

From Probation – YPP: arrest & offence data (primary & reoffending), referral & sentence data, court orders & community orders, demographics & race/ethnicity, socio-economic status & accommodation, school attendance, family/peer environment, attitudes to crime, behaviour & engagement in interventions, psychological health & wellbeing, substance misuse, service interaction & assessments, national/regional recidivism trends.

From Oberstown: demographics & ethnicity, offence/arrest/remand/sentence data, family circumstances & relationships, accommodation/homelessness, substance misuse, CEHOP domains (care, education, health, offending behaviour, prep for leaving), daily behaviour (positive/negative), daily interactions, verbal incidents.

From Tusla – Special Care: care and placement plans, incident-specific risk assessments, demographics & ethnicity, geographic region, referral information, behaviour, education & treatment/intervention information, antisocial/violent incidents (significant events), substance misuse.

From Standardised Assessment Tools (e.g., YLS/CMI): structured risk/need scores, dynamic factors, protective factors, progress/change over time.

From Youth Self-Report & Victimisation Surveys: self-reported offending and victimisation, unreported crime, substance use, attitudes to crime/police/justice, wellbeing indicators.
`.trim(),
    outputs: "Latent embeddings + hidden youth profiles (clusters).",
    whyNovel: `
Learns nonlinear hidden patterns across rich multi-agency youth data by compressing all these variables into meaningful representations, revealing youth subgroups that standard clustering or cross-tabs cannot detect.
`.trim(),
    who: `
Identifies hidden youth profiles such as “high antisocial behaviour & low engagement”, “school-disengaged but low offending”, “trauma-heavy but low offence seriousness”.
`.trim(),
    how: "—",
    what: "—",
    utility: `
Tailors interventions and diversion programmes to specific cluster types; supports early identification of emerging high-need or high-risk profiles across agencies.
`.trim(),
    yIndex: 0,
  },

  gnn: {
    baseId: "gnn",
    rowLabel: "Operational – Graph Neural Networks (GNNs)",
    owners: `
AGS (Youth Diversion / PULSE),
GYDP providers,
Probation YPP,
Tusla – Special Care.
`.trim(),
    inputs: `
From Youth Diversion / PULSE / GSAS: offence types and incident links that show co-involvement in incidents, local antisocial behaviour trends (used to define local network context), project referrals and service interaction (youth–service edges), demographics and parent/guardian details (used to derive family links where appropriate).

From GYDPs: family & peer relationships (explicit peer network information), participant history of offending & victimisation, youth behaviour and engagement in interventions, referrals & service interactions, local crime/ASB trends (contextual network features).

From Probation – YPP: family/peer environment, service interaction & assessments, co-participation in community orders or programmes, arrest & offence data indicating co-offending or shared locations.

From Tusla – Special Care: referral information, family relationships implicit in care plans and case file notes, multidisciplinary meeting records (networks between professionals and services around a young person).
`.trim(),
    outputs: `
Network communities (youth clusters), node influence / risk scores, link predictions (likelihood of future co-offending or shared service contact).
`.trim(),
    whyNovel: `
Incorporates relational structure directly by learning from youth–youth, youth–family, and youth–service connections, capturing peer influence and service-network effects that traditional “flat” ML completely ignores.
`.trim(),
    who: `
Identifies youth clusters that are tightly linked through co-offending, shared GYDP/Probation/Tusla involvement, or common peer/family networks.
`.trim(),
    how: `
Predicts how risk or offending behaviour might propagate across referral, peer, or co-offending networks.
`.trim(),
    what: "—",
    utility: `
Supports peer- and network-based interventions (e.g., targeting influential nodes, disrupting harmful peer clusters, coordinating services around central youth).
`.trim(),
    yIndex: 1,
  },

  bayesDpm: {
    baseId: "bayesDpm",
    rowLabel:
      "Operational & Strategic (linked datasets) – Bayesian Nonparametric Models (Dirichlet Process Mixtures)",
    owners: `
AGS,
GYDP providers,
Probation YPP,
Oberstown,
Tusla,
CSO / DoJ/DCEDIY (National Youth Justice Statistics),
Longitudinal Outcome / Recidivism Studies.
`.trim(),
    inputs: `
From AGS Youth Diversion & PULSE: offence types, cautions, incident location, local antisocial behaviour trends, history of criminal/antisocial activity & victimisation, demographics.

From GYDPs: history of offending & victimisation, demographics, socio-economic & accommodation info, school attendance, family & peer relationships, behaviour & engagement, attitudes to crime, development & wellbeing, health/leisure, substance misuse.

From Probation – YPP: arrest & offence data, recidivism trends, demographics & ethnicity, socio-economic status & accommodation, school attendance, family/peer environment, attitudes to crime, behaviour & engagement, psychological health, substance misuse.

From Oberstown: demographics & ethnicity, admissions & placement numbers, offence/remand/sentence data, CEHOP data, family circumstances, accommodation, substance misuse, daily behaviour.

From Tusla – Special Care: demographics & ethnicity, geographic region, behaviour, education & intervention information, antisocial/violent incidents.

From National Youth Justice / Crime Statistics: aggregated youth crime, cautions, court outcomes, probation, detention, recidivism, demographics, regional trends.

From Longitudinal Outcome / Recidivism Studies: linked long-term offending, education, employment, and health outcomes.
`.trim(),
    outputs:
      "Flexible, evolving youth categories / “types” that can change as new data arrives.",
    whyNovel: `
Uses infinite-capacity clustering that does not require choosing the number of youth types in advance; it can create new types as behaviours and system patterns change over years, ideal for a changing justice environment.
`.trim(),
    who: `
Identifies new youth subtypes such as “digital-conflict driven”, “chronic low-level ASB”, “late-onset serious violence”, etc., based on full multi-agency data.
`.trim(),
    how: `
Tracks the emergence, expansion or shrinking of these youth types over time and across regions.
`.trim(),
    what: "—",
    utility: `
Provides early warning when new problematic youth types appear or when existing types become more prevalent; supports adaptive policy and programme development.
`.trim(),
    yIndex: 2,
  },

  fairnessMl: {
    baseId: "fairnessMl",
    rowLabel:
      "Operational & Management/QA – Fairness-Aware ML (Adversarial Debiasing)",
    owners: `
AGS,
Courts Service,
Probation,
Oberstown,
Tusla,
Agency MIS / Governance Systems.
`.trim(),
    inputs: `
From AGS Youth Diversion / PULSE / National Stats: decisions on cautions (suitable/unsuitable), referrals accepted/declined, offence types, outcomes, demographics incl. gender and race/ethnicity, geographic region.

From Courts Service – Youth Cases: geographical region of case, offence/arrest data, summons/charges, juvenile court outcomes, demographics incl. gender and race/ethnicity, parent/guardian info.

From Probation – YPP: referral & sentence data, court orders & community orders, recidivism outcomes, demographics & ethnicity, socio-economic status & accommodation, service interaction and assessments.

From Oberstown: admissions and placement decisions, sentence/remand data, demographics & ethnicity.

From Tusla – Special Care: referral information, placement decisions, demographics & ethnicity, incident-specific risk assessments.

From Agency Operational & MIS Systems: performance indicators on who gets which intervention, timeliness, compliance, caseloads.
`.trim(),
    outputs: `
Bias-adjusted predictions, fairness metrics across groups (e.g., by gender, ethnicity, region).
`.trim(),
    whyNovel: `
Uses adversarial training to force risk or outcome predictions to be independent of protected attributes (like ethnicity or gender), going beyond simply “checking” fairness to actively correcting bias.
`.trim(),
    who: `
Ensures identification of high-risk youth is not systematically skewed against specific genders, ethnicities, or regions.
`.trim(),
    how: "—",
    what: "—",
    utility: `
Helps agencies demonstrate and monitor equitable treatment and resource allocation; supports compliance with equality and human-rights legislation.
`.trim(),
    yIndex: 3,
  },

  lstmGru: {
    baseId: "lstmGru",
    rowLabel: "Operational – LSTM / GRU Deep Sequence Models",
    owners: `
AGS (Pulse/YDP),
Probation – YPP,
Oberstown,
GYDP,
Tusla – Special Care,
Agency MIS.
`.trim(),
    inputs: `
From AGS / Pulse / YDP: time-stamped offences and incidents, cautions, referrals and project participation, history of antisocial behaviour, service interactions over time.

From Probation – YPP: time-ordered arrest & offence records, referral & sentence events, court and community order start/finish dates, assessment times, supervision/contact events, recidivism events, engagement/non-compliance episodes, substance misuse indicators over time.

From Oberstown: admission and discharge dates, remand/sentence events, daily behaviour records, CEHOP plan updates, family contact records, incidents (positive and negative) over time.

From GYDPs: dates of assessments, project entry/exit, session attendance, changes in school attendance, engagement in interventions, recorded behaviour changes.

From Tusla – Special Care: sequence of care and placement plans, childcare reviews, incident-specific risk assessments, education and treatment/intervention episodes, antisocial/violent incidents.

From Agency MIS: time-stamped performance and service-use records (e.g., intervention start/end).
`.trim(),
    outputs: `
Prediction of the next key event (breach, reoffence, escalation, disengagement) and longer-term trajectories of system contact.
`.trim(),
    whyNovel: `
Learns long-term temporal dependencies in the full sequence of justice and care events, using the entire ordered history (not just the last snapshot), to anticipate what will happen next.
`.trim(),
    who: "—",
    how: `
Predicts likely pathways such as diversion → court → community supervision → detention (or successful desistance).
`.trim(),
    what: "—",
    utility: `
Allows earlier and more precise identification of youth likely to escalate, breach conditions, or disengage, supporting targeted early interventions and resource planning.
`.trim(),
    yIndex: 4,
  },

  hmm: {
    baseId: "hmm",
    rowLabel: "Operational – Hidden Markov Models (HMMs)",
    owners: `
Probation – YPP,
Oberstown,
Tusla – Special Care,
GYDPs,
Standardised Assessment Tools.
`.trim(),
    inputs: `
From Probation – YPP: repeated risk/need assessments (e.g., YLS/CMI and similar tools), assessment reports for courts, regular supervision assessments, behaviour & engagement trends, recidivism events.

From Oberstown: daily behaviour records (positive and negative), daily interactions, verbal incidents, CEHOP review updates, placement planning reports.

From Tusla – Special Care: incident-specific risk assessments, childcare reviews, behaviour records, education & treatment/intervention updates, significant antisocial/violent incidents over time.

From GYDPs: regular risk assessment and project records showing change in youth behaviour, engagement, school attendance and attitudes.

From Standardised Tools: structured risk/need scores, dynamic factors and protective factors tracked at review points.
`.trim(),
    outputs: `
Latent (hidden) risk/behavioural states and state transition probabilities over time.
`.trim(),
    whyNovel: `
Reveals unobserved phases of risk or stability through patterns in repeated scores and behaviour logs, giving a structured picture (e.g., “stable-low”, “volatile”, “escalating”) that frontline measures alone do not label.
`.trim(),
    who: "—",
    how: `
Shows how youths move between hidden states such as “low but rising risk”, “unstable”, “stabilising after intervention”.
`.trim(),
    what: "—",
    utility: `
Supports timely escalation or de-escalation of supervision, early warnings when youth enter high-risk states, and monitoring of stabilisation following interventions.
`.trim(),
    yIndex: 5,
  },

  causalForest: {
    baseId: "causalForest",
    rowLabel: "Operational & Management – Causal Forests / Double Machine Learning",
    owners: `
Probation – YPP,
GYDPs,
Tusla – Special Care,
Oberstown,
Longitudinal Outcome / Recidivism Studies,
Agency MIS.
`.trim(),
    inputs: `
From Probation – YPP: intervention types (e.g., programmes, community orders, supervision intensity), referral & sentence data, recidivism outcomes, changes in risk scores, engagement levels, socio-economic and accommodation info, family/peer environment.

From GYDPs: types and intensity of project activities, participation and attendance, referrals to other services, youth behaviour and engagement, local crime/ASB trends, substance misuse, school attendance.

From Tusla – Special Care: care and placement plans, education and treatment/intervention information, incident-specific risk assessments, antisocial/violent incidents, behaviour changes.

From Oberstown: CEHOP interventions (care, education, health, offending behaviour programmes), daily behaviour changes, preparation for leaving, post-release outcomes if available.

From Longitudinal Outcome / Recidivism Studies: long-term reoffending, education, employment and health outcomes linked to previous interventions.

From Agency MIS: utilisation of different interventions, caseload data, performance measures.
`.trim(),
    outputs: `
Individual-level treatment effects (which intervention worked for which youth, and by how much).
`.trim(),
    whyNovel: `
Uses state-of-the-art causal machine learning to estimate “what would have happened without the intervention” for each youth, handling confounding much better than simple before/after or regression.
`.trim(),
    who: "—",
    how: `
Identifies which interventions or combinations actually cause reductions in reoffending, improvements in risk scores, or better education/health outcomes for different youth profiles.
`.trim(),
    what: "—",
    utility: `
Enables agencies to invest in the most effective programmes, adapt or stop ineffective ones, and tailor intervention mixes to youth characteristics (precision intervention).
`.trim(),
    yIndex: 6,
  },

  bayesGrowth: {
    baseId: "bayesGrowth",
    rowLabel:
      "Management / QA – Bayesian Hierarchical Growth Models",
    owners: `
Probation – YPP,
Oberstown,
GYDPs,
Tusla,
Agency Operational & MIS Systems,
Standardised Assessment Tools.
`.trim(),
    inputs: `
From Probation – YPP: repeated YLS/CMI or similar risk/need scores, recidivism over time, service interaction data, across multiple regions and community-based organisations (CBOs).

From Oberstown: repeated CEHOP assessments, behaviour over time, education progress, preparation for leaving, placement lengths and outcomes by unit.

From GYDPs: repeated risk assessments, engagement measures, school attendance and behaviour over project duration, project-level performance metrics.

From Tusla – Special Care: repeated risk assessments and care plans, incident data over time by unit/home.

From Agency MIS: performance indicators, caseloads, timeliness, compliance, intervention usage by site.

From Standardised Tools: structured risk/need scores and changes over time at youth and project level.
`.trim(),
    outputs: `
Risk-change curves for youth and multi-level effects (youth, project, unit, county).
`.trim(),
    whyNovel: `
Provides a multi-level statistical framework that simultaneously models how risk changes for individual youth and how this varies across CBOs, units, counties or agencies.
`.trim(),
    who: "—",
    how: `
Explains why some projects/units show steeper improvements than others after controlling for youth mix.
`.trim(),
    what: "—",
    utility: `
Supports fair performance benchmarking, identifies high-performing sites and those needing support, and guides resource allocation and scaling of successful models.
`.trim(),
    yIndex: 7,
  },

  dtw: {
    baseId: "dtw",
    rowLabel:
      "Operational – Dynamic Time Warping (DTW) Trajectory Clustering",
    owners: `
GYDPs,
Probation – YPP,
Oberstown,
Tusla,
Standardised Assessment Tools.
`.trim(),
    inputs: `
From GYDPs: time series of risk assessments, behaviour and engagement records, school attendance patterns, substance misuse indicators as they evolve during project involvement.

From Probation – YPP: sequences of risk/need scores (YLS/CMI etc.), behaviour/compliance notes, recidivism events, supervision changes.

From Oberstown: daily or weekly behaviour scores, CEHOP-related progress measures, incident frequencies over time.

From Tusla – Special Care: sequences of incident-specific risk assessments, behaviour records, education & treatment engagement over placement.

From Standardised Tools: repeated scores and indicators at multiple review points.
`.trim(),
    outputs: `
Time-aligned clusters of risk/behavioural trajectories.
`.trim(),
    whyNovel: `
Uses elastic time alignment so that youth who improve or deteriorate at different speeds can still be grouped as having similar “shape of journey”, instead of being misclassified because they change faster/slower.
`.trim(),
    who: `
Groups youth with similar risk/behavioural journeys (e.g., early improvers, late improvers, chronic high-risk).
`.trim(),
    how: `
Predicts which trajectory a youth is currently following and where they are likely to head.
`.trim(),
    what: "—",
    utility: `
Supports personalised case planning, matching youth to intervention strategies that worked for similar trajectories, and monitoring whether a youth is deviating from an expected improvement path.
`.trim(),
    yIndex: 8,
  },

  rl: {
    baseId: "rl",
    rowLabel:
      "Operational – Reinforcement Learning (Policy Optimisation)",
    owners: `
Probation – YPP,
GYDPs,
Tusla – Special Care,
Oberstown,
Agency MIS,
Longitudinal Outcome / Recidivism Studies.
`.trim(),
    inputs: `
From Probation – YPP: sequences of decisions about supervision intensity, programme assignments, court/community orders, and their subsequent outcomes (recidivism, risk changes, engagement).

From GYDPs: sequences of project-level interventions (session types, frequency, referrals to other services), and follow-up outcomes (behaviour change, continued participation, offending/victimisation).

From Tusla – Special Care: sequences of placement and care plan decisions, education and treatment/intervention steps, and subsequent incidents or stabilisation.

From Oberstown: progression through CEHOP interventions, behaviour responses to different strategies, preparation for leaving and post-release outcomes where linked.

From Agency MIS: time-stamped intervention choices and operational constraints (e.g., capacity).

From Longitudinal Studies: long-term recidivism and life-course outcomes following different combinations of interventions.
`.trim(),
    outputs: `
Optimal intervention policies: suggestions for “best next action” sequences under ethical and operational constraints.
`.trim(),
    whyNovel: `
Learns adaptive decision policies by simulating many possible intervention sequences and their observed outcomes, optimising over time rather than only looking at single-step effects.
`.trim(),
    who: "—",
    how: `
Shows which ordered sequences of actions (e.g., early family work + later education support) lead to the best long-term outcomes for specific youth profiles.
`.trim(),
    what: "—",
    utility: `
Provides decision-support tools for case managers and planners, suggesting promising next steps while respecting legal, ethical and resource constraints.
`.trim(),
    yIndex: 9,
  },

  spatioTemporal: {
    baseId: "spatioTemporal",
    rowLabel:
      "Strategic / System-wide – Spatio-Temporal Deep Learning (ConvLSTM / ST-GNN)",
    owners: `
AGS (PULSE, Youth Crime Records),
CSO,
DoJ/DCEDIY,
Probation,
Courts Service,
Oberstown.
`.trim(),
    inputs: `
From Garda PULSE System – Youth Crime Records: all recorded youth offences and incidents, locations, offence types, outcomes, links to Youth Referral System.

From Youth Diversion Programme data: local antisocial behaviour trends, incident locations, cautions.

From National Youth Justice / Crime Statistics Series: aggregated national data on youth crime, cautions, court outcomes, probation supervision, detention, recidivism, demographics, regional trends.

From Probation / Courts / Oberstown: regional counts of referrals, court outcomes, community orders, probation supervision, detention episodes over time.
`.trim(),
    outputs: `
Regional youth crime/ASB forecasts, spatio-temporal hotspot maps, risk surfaces over time.
`.trim(),
    whyNovel: `
Jointly models space and time using deep learning, learning how patterns of youth crime and ASB move across counties and periods, far beyond simple hotspot mapping or time-series alone.
`.trim(),
    who: "—",
    how: "—",
    what: `
Predicts where and when youth crime or antisocial behaviour is likely to increase, at county/region level.
`.trim(),
    utility: `
Helps AGS, DoJ, DCEDIY and local partnerships plan and target regional interventions, resource deployment, and youth services to anticipated hotspots or emerging high-risk areas.
`.trim(),
    yIndex: 10,
  },

  bsts: {
    baseId: "bsts",
    rowLabel:
      "Strategic / Policy – Bayesian Structural Time Series (BSTS)",
    owners: `
CSO,
DoJ/DCEDIY,
AGS,
Probation,
Courts Service,
Oberstown.
`.trim(),
    inputs: `
From National Youth Justice / Crime Statistics Series: annual and quarterly youth crime rates, cautions, court outcomes, probation supervision volumes, detention numbers, recidivism indicators, demographics and regional trends.

From Probation, Courts, Oberstown, AGS: agency-level time series of key indicators (e.g., youth referrals, orders, custody episodes) reported in annual or quarterly stats.

From Longitudinal Outcome / Recidivism Studies: long-run series of reoffending rates.
`.trim(),
    outputs: `
Policy impact estimates and counterfactual trends (“what if this strategy hadn’t happened?”).
`.trim(),
    whyNovel: `
Uses Bayesian state-space modelling to build a credible “what would have happened anyway” baseline, allowing robust assessment of whether a policy (e.g., National Youth Justice Strategy) actually changed trends.
`.trim(),
    who: "—",
    how: "—",
    what: `
Shows whether national policies, funding changes, or strategic initiatives have measurably influenced youth crime, cautions, supervision and detention over time.
`.trim(),
    utility: `
Provides evidence for policymakers and oversight groups on the real impact of strategies, justifying continuation, modification or replacement of major initiatives.
`.trim(),
    yIndex: 11,
  },

  bertopic: {
    baseId: "bertopic",
    rowLabel:
      "Strategic & Analytical – BERTopic (Topic Modelling on Offence Narratives)",
    owners: `
Courts Service,
AGS (narrative records where available),
Probation,
Oberstown,
Tusla – Special Care,
Research Surveys (where open text exists).
`.trim(),
    inputs: `
From Courts Service – Youth Cases: textual offence/arrest descriptions where recorded, narrative elements in court documents.

From AGS / PULSE (where narrative fields exist): incident narratives, qualitative descriptions of ASB or offences.

From Probation – YPP: narrative parts of assessment reports, case management summaries describing offence context, attitudes to crime, family/peer context.

From Oberstown: narrative case management notes, CEHOP documentation, descriptions of incidents and behaviour.

From Tusla – Special Care: case file notes, incident-specific narratives, childcare reviews.

From Youth Self-Report & Victimisation Surveys: any open-text responses describing offending, victimisation and attitudes.
`.trim(),
    outputs: `
Clusters of latent offence and behaviour themes, evolving over time.
`.trim(),
    whyNovel: `
Combines transformer embeddings with clustering to discover semantic themes in text (e.g., “social media conflict”, “group violence near schools”) that are invisible to keyword searches or structured codes.
`.trim(),
    who: `
Identifies youth groupings linked to particular crime themes (e.g., online conflict theft, peer bullying, territorial disputes).
`.trim(),
    how: "—",
    what: `
Reveals new and shifting offence themes and narratives across the youth justice system.
`.trim(),
    utility: `
Helps agencies refine offence categories, design targeted interventions for emerging problems (e.g., online bullying, weapon-carrying cultures), and update monitoring frameworks to capture new forms of harm.
`.trim(),
    yIndex: 12,
  },

  networkPropagation: {
    baseId: "networkPropagation",
    rowLabel:
      "Strategic / System-wide – Network Propagation Models (Crime Diffusion)",
    owners: `
AGS (PULSE / Youth Crime Records),
CSO,
DoJ/DCEDIY.
`.trim(),
    inputs: `
From Garda PULSE System – Youth Crime Records: locations and offence types for all youth incidents, linked to counties or smaller areas.

From National Youth Justice / Crime Statistics Series: aggregated youth crime and recidivism by county/region over time.

From Youth Diversion / Local ASB Data: local antisocial behaviour trends and incident locations.

From Garda PULSE / National Stats: geographic information needed to define adjacency between areas (neighbouring counties/regions).
`.trim(),
    outputs: `
Forecasts of how youth crime/ASB may spread across neighbouring regions and over time.
`.trim(),
    whyNovel: `
Uses spatial diffusion models to simulate contagion-like spread of crime (e.g., from one county to neighbouring areas), going beyond static hotspot maps by modelling directional spillover.
`.trim(),
    who: "—",
    how: "—",
    what: `
Shows how increases in youth crime or ASB in one area may lead to rises in adjacent areas if not addressed.
`.trim(),
    utility: `
Supports early-warning systems and cross-county coordination; enables DoJ, AGS and local partnerships to act before problems spread regionally.
`.trim(),
    yIndex: 13,
  },
};

// X positions for each column
const X_TECH = 250;
const X_OWNERS = 700;
const X_INPUTS = 1150;
const X_OUTPUTS = 1600;
const X_NOVEL = 2050;
const X_WHO = 2500;
const X_HOW = 2950;
const X_WHAT = 3400;
const X_UTILITY = 3850;

// Start with only a circular root node
const initialNodes = [
  {
    id: "root",
    position: { x: 0, y: 200 },
    data: { label: "" },
    sourcePosition: "right",
    style: {
      width: 80,
      height: 80,
      borderRadius: "50%",
      border: "2px solid #1f2933",
      background: "#1f4f6b",
    },
  },
];

const initialEdges = [];

export default function GovernanceTechniquesFlow() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onNodeClick = useCallback(
    (_, node) => {
      // 1) ROOT → toggle all technique rows
      if (node.id === "root") {
        const hasTechs = nodes.some((n) => n.id.startsWith("tech-"));

        if (hasTechs) {
          // collapse everything
          setNodes((prev) => prev.filter((n) => n.id === "root"));
          setEdges([]);
          return;
        }

        // expand – show all techniques as a vertical list
        setNodes((prev) => {
          const already = prev.some((n) => n.id.startsWith("tech-"));
          if (already) return prev;

          const newNodes = [...prev];
          Object.values(techniqueConfigs).forEach((cfg) => {
            const y = 20 + cfg.yIndex * 110;
            newNodes.push({
              id: `tech-${cfg.baseId}`,
              position: { x: X_TECH, y },
              data: { label: cfg.rowLabel },
              sourcePosition: "right",
              targetPosition: "left",
              style: {
                padding: 10,
                borderRadius: 20,
                background: "#1f4f6b",
                border: "2px solid #1f2933",
                fontSize: 11,
                color: "white",
                width: 300,
                whiteSpace: "pre-line",
              },
            });
          });
          return newNodes;
        });

        setEdges((prev) => {
          const already = prev.some((e) => e.source === "root");
          if (already) return prev;

          const newEdges = [...prev];
          Object.values(techniqueConfigs).forEach((cfg) => {
            newEdges.push({
              id: `edge-root-${cfg.baseId}`,
              source: "root",
              target: `tech-${cfg.baseId}`,
              type: "straight",
              markerEnd: { type: MarkerType.ArrowClosed },
              style: { strokeWidth: 1.5 },
            });
          });
          return newEdges;
        });

        return;
      }

      // Helper: remove a set of descendant nodes+edges
      const removeByIds = (idsToRemove) => {
        setNodes((prev) => prev.filter((n) => !idsToRemove.has(n.id)));
        setEdges((prev) =>
          prev.filter(
            (e) => !idsToRemove.has(e.source) && !idsToRemove.has(e.target)
          )
        );
      };

      // 2) TECH → toggle owners + everything to the right for that row
      if (node.id.startsWith("tech-")) {
        const baseId = node.id.replace("tech-", "");
        const cfg = techniqueConfigs[baseId];
        if (!cfg) return;

        const ownersId = `owners-${baseId}`;
        const ownersExists = nodes.some((n) => n.id === ownersId);

        if (ownersExists) {
          const idsToRemove = new Set([
            `owners-${baseId}`,
            `inputs-${baseId}`,
            `outputs-${baseId}`,
            `novel-${baseId}`,
            `who-${baseId}`,
            `how-${baseId}`,
            `what-${baseId}`,
            `utility-${baseId}`,
          ]);
          removeByIds(idsToRemove);
          return;
        }

        const ownersY = node.position.y;

        setNodes((prev) => {
          if (prev.some((n) => n.id === ownersId)) return prev;
          return [
            ...prev,
            {
              id: ownersId,
              position: { x: X_OWNERS, y: ownersY },
              data: { label: cfg.owners },
              sourcePosition: "right",
              targetPosition: "left",
              style: {
                padding: 10,
                borderRadius: 20,
                background: "#1f4f6b",
                border: "2px solid #1f2933",
                fontSize: 10,
                color: "white",
                width: 260,
                whiteSpace: "pre-line",
              },
            },
          ];
        });

        setEdges((prev) => {
          const id = `edge-tech-owners-${baseId}`;
          if (prev.some((e) => e.id === id)) return prev;
          return [
            ...prev,
            {
              id,
              source: `tech-${baseId}`,
              target: ownersId,
              type: "straight",
              markerEnd: { type: MarkerType.ArrowClosed },
              style: { strokeWidth: 1.5 },
            },
          ];
        });

        return;
      }

      // 3) OWNERS → toggle inputs + everything to the right
      if (node.id.startsWith("owners-")) {
        const baseId = node.id.replace("owners-", "");
        const cfg = techniqueConfigs[baseId];
        if (!cfg) return;

        const inputsId = `inputs-${baseId}`;
        const exists = nodes.some((n) => n.id === inputsId);

        if (exists) {
          const idsToRemove = new Set([
            `inputs-${baseId}`,
            `outputs-${baseId}`,
            `novel-${baseId}`,
            `who-${baseId}`,
            `how-${baseId}`,
            `what-${baseId}`,
            `utility-${baseId}`,
          ]);
          removeByIds(idsToRemove);
          return;
        }

        const inputsY = node.position.y;

        setNodes((prev) => {
          if (prev.some((n) => n.id === inputsId)) return prev;
          return [
            ...prev,
            {
              id: inputsId,
              position: { x: X_INPUTS, y: inputsY },
              data: { label: `Input Variables Needed:\n${cfg.inputs}` },
              sourcePosition: "right",
              targetPosition: "left",
              style: {
                padding: 10,
                borderRadius: 20,
                background: "#1f4f6b",
                border: "2px solid #1f2933",
                fontSize: 9,
                color: "white",
                width: 320,
                whiteSpace: "pre-line",
              },
            },
          ];
        });

        setEdges((prev) => {
          const id = `edge-owners-inputs-${baseId}`;
          if (prev.some((e) => e.id === id)) return prev;
          return [
            ...prev,
            {
              id,
              source: `owners-${baseId}`,
              target: inputsId,
              type: "straight",
              markerEnd: { type: MarkerType.ArrowClosed },
              style: { strokeWidth: 1.5 },
            },
          ];
        });

        return;
      }

      // 4) INPUTS → toggle outputs + everything to the right
      if (node.id.startsWith("inputs-")) {
        const baseId = node.id.replace("inputs-", "");
        const cfg = techniqueConfigs[baseId];
        if (!cfg) return;

        const outputsId = `outputs-${baseId}`;
        const exists = nodes.some((n) => n.id === outputsId);

        if (exists) {
          const idsToRemove = new Set([
            `outputs-${baseId}`,
            `novel-${baseId}`,
            `who-${baseId}`,
            `how-${baseId}`,
            `what-${baseId}`,
            `utility-${baseId}`,
          ]);
          removeByIds(idsToRemove);
          return;
        }

        const outputsY = node.position.y;

        setNodes((prev) => {
          if (prev.some((n) => n.id === outputsId)) return prev;
          return [
            ...prev,
            {
              id: outputsId,
              position: { x: X_OUTPUTS, y: outputsY },
              data: { label: `Outputs Produced:\n${cfg.outputs}` },
              sourcePosition: "right",
              targetPosition: "left",
              style: {
                padding: 10,
                borderRadius: 20,
                background: "#1f4f6b",
                border: "2px solid #1f2933",
                fontSize: 10,
                color: "white",
                width: 260,
                whiteSpace: "pre-line",
              },
            },
          ];
        });

        setEdges((prev) => {
          const id = `edge-inputs-outputs-${baseId}`;
          if (prev.some((e) => e.id === id)) return prev;
          return [
            ...prev,
            {
              id,
              source: `inputs-${baseId}`,
              target: outputsId,
              type: "straight",
              markerEnd: { type: MarkerType.ArrowClosed },
              style: { strokeWidth: 1.5 },
            },
          ];
        });

        return;
      }

      // 5) OUTPUTS → toggle Why It’s Novel + everything to the right
      if (node.id.startsWith("outputs-")) {
        const baseId = node.id.replace("outputs-", "");
        const cfg = techniqueConfigs[baseId];
        if (!cfg) return;

        const novelId = `novel-${baseId}`;
        const exists = nodes.some((n) => n.id === novelId);

        if (exists) {
          const idsToRemove = new Set([
            `novel-${baseId}`,
            `who-${baseId}`,
            `how-${baseId}`,
            `what-${baseId}`,
            `utility-${baseId}`,
          ]);
          removeByIds(idsToRemove);
          return;
        }

        const novelY = node.position.y;

        setNodes((prev) => {
          if (prev.some((n) => n.id === novelId)) return prev;
          return [
            ...prev,
            {
              id: novelId,
              position: { x: X_NOVEL, y: novelY },
              data: { label: `Why It’s Novel:\n${cfg.whyNovel}` },
              sourcePosition: "right",
              targetPosition: "left",
              style: {
                padding: 10,
                borderRadius: 20,
                background: "#1f4f6b",
                border: "2px solid #1f2933",
                fontSize: 10,
                color: "white",
                width: 280,
                whiteSpace: "pre-line",
              },
            },
          ];
        });

        setEdges((prev) => {
          const id = `edge-outputs-novel-${baseId}`;
          if (prev.some((e) => e.id === id)) return prev;
          return [
            ...prev,
            {
              id,
              source: `outputs-${baseId}`,
              target: novelId,
              type: "straight",
              markerEnd: { type: MarkerType.ArrowClosed },
              style: { strokeWidth: 1.5 },
            },
          ];
        });

        return;
      }

      // 6) NOVEL → toggle WHO (Q1) + everything to the right
      if (node.id.startsWith("novel-")) {
        const baseId = node.id.replace("novel-", "");
        const cfg = techniqueConfigs[baseId];
        if (!cfg) return;

        const whoId = `who-${baseId}`;
        const exists = nodes.some((n) => n.id === whoId);

        if (exists) {
          const idsToRemove = new Set([
            `who-${baseId}`,
            `how-${baseId}`,
            `what-${baseId}`,
            `utility-${baseId}`,
          ]);
          removeByIds(idsToRemove);
          return;
        }

        const whoY = node.position.y;

        setNodes((prev) => {
          if (prev.some((n) => n.id === whoId)) return prev;
          return [
            ...prev,
            {
              id: whoId,
              position: { x: X_WHO, y: whoY },
              data: { label: `WHO? (Q1):\n${cfg.who}` },
              sourcePosition: "right",
              targetPosition: "left",
              style: {
                padding: 10,
                borderRadius: 20,
                background: "#1f4f6b",
                border: "2px solid #1f2933",
                fontSize: 10,
                color: "white",
                width: 260,
                whiteSpace: "pre-line",
              },
            },
          ];
        });

        setEdges((prev) => {
          const id = `edge-novel-who-${baseId}`;
          if (prev.some((e) => e.id === id)) return prev;
          return [
            ...prev,
            {
              id,
              source: `novel-${baseId}`,
              target: whoId,
              type: "straight",
              markerEnd: { type: MarkerType.ArrowClosed },
              style: { strokeWidth: 1.5 },
            },
          ];
        });

        return;
      }

      // 7) WHO → toggle HOW (Q2) + everything to the right
      if (node.id.startsWith("who-")) {
        const baseId = node.id.replace("who-", "");
        const cfg = techniqueConfigs[baseId];
        if (!cfg) return;

        const howId = `how-${baseId}`;
        const exists = nodes.some((n) => n.id === howId);

        if (exists) {
          const idsToRemove = new Set([
            `how-${baseId}`,
            `what-${baseId}`,
            `utility-${baseId}`,
          ]);
          removeByIds(idsToRemove);
          return;
        }

        const howY = node.position.y;

        setNodes((prev) => {
          if (prev.some((n) => n.id === howId)) return prev;
          return [
            ...prev,
            {
              id: howId,
              position: { x: X_HOW, y: howY },
              data: { label: `HOW? (Q2):\n${cfg.how}` },
              sourcePosition: "right",
              targetPosition: "left",
              style: {
                padding: 10,
                borderRadius: 20,
                background: "#1f4f6b",
                border: "2px solid #1f2933",
                fontSize: 10,
                color: "white",
                width: 260,
                whiteSpace: "pre-line",
              },
            },
          ];
        });

        setEdges((prev) => {
          const id = `edge-who-how-${baseId}`;
          if (prev.some((e) => e.id === id)) return prev;
          return [
            ...prev,
            {
              id,
              source: `who-${baseId}`,
              target: howId,
              type: "straight",
              markerEnd: { type: MarkerType.ArrowClosed },
              style: { strokeWidth: 1.5 },
            },
          ];
        });

        return;
      }

      // 8) HOW → toggle WHAT (Q3) + everything to the right
      if (node.id.startsWith("how-")) {
        const baseId = node.id.replace("how-", "");
        const cfg = techniqueConfigs[baseId];
        if (!cfg) return;

        const whatId = `what-${baseId}`;
        const exists = nodes.some((n) => n.id === whatId);

        if (exists) {
          const idsToRemove = new Set([
            `what-${baseId}`,
            `utility-${baseId}`,
          ]);
          removeByIds(idsToRemove);
          return;
        }

        const whatY = node.position.y;

        setNodes((prev) => {
          if (prev.some((n) => n.id === whatId)) return prev;
          return [
            ...prev,
            {
              id: whatId,
              position: { x: X_WHAT, y: whatY },
              data: { label: `WHAT? (Q3):\n${cfg.what}` },
              sourcePosition: "right",
              targetPosition: "left",
              style: {
                padding: 10,
                borderRadius: 20,
                background: "#1f4f6b",
                border: "2px solid #1f2933",
                fontSize: 10,
                color: "white",
                width: 260,
                whiteSpace: "pre-line",
              },
            },
          ];
        });

        setEdges((prev) => {
          const id = `edge-how-what-${baseId}`;
          if (prev.some((e) => e.id === id)) return prev;
          return [
            ...prev,
            {
              id,
              source: `how-${baseId}`,
              target: whatId,
              type: "straight",
              markerEnd: { type: MarkerType.ArrowClosed },
              style: { strokeWidth: 1.5 },
            },
          ];
        });

        return;
      }

      // 9) WHAT → toggle Practical Utility
      if (node.id.startsWith("what-")) {
        const baseId = node.id.replace("what-", "");
        const cfg = techniqueConfigs[baseId];
        if (!cfg) return;

        const utilityId = `utility-${baseId}`;
        const exists = nodes.some((n) => n.id === utilityId);

        if (exists) {
          const idsToRemove = new Set([`utility-${baseId}`]);
          removeByIds(idsToRemove);
          return;
        }

        const utilityY = node.position.y;

        setNodes((prev) => {
          if (prev.some((n) => n.id === utilityId)) return prev;
          return [
            ...prev,
            {
              id: utilityId,
              position: { x: X_UTILITY, y: utilityY },
              data: { label: `Practical Utility:\n${cfg.utility}` },
              targetPosition: "left",
              style: {
                padding: 10,
                borderRadius: 20,
                background: "#1f4f6b",
                border: "2px solid #1f2933",
                fontSize: 10,
                color: "white",
                width: 300,
                whiteSpace: "pre-line",
              },
            },
          ];
        });

        setEdges((prev) => {
          const id = `edge-what-utility-${baseId}`;
          if (prev.some((e) => e.id === id)) return prev;
          return [
            ...prev,
            {
              id,
              source: `what-${baseId}`,
              target: utilityId,
              type: "straight",
              markerEnd: { type: MarkerType.ArrowClosed },
              style: { strokeWidth: 1.5 },
            },
          ];
        });

        return;
      }

      // 10) Optional: clicking utility node hides it
      if (node.id.startsWith("utility-")) {
        const baseId = node.id.replace("utility-", "");
        const utilityId = `utility-${baseId}`;
        const idsToRemove = new Set([utilityId]);
        removeByIds(idsToRemove);
        return;
      }
    },
    [nodes, edges, setNodes, setEdges]
  );

  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        fitView
        panOnScroll
        zoomOnScroll
        zoomOnPinch
      >
        <Controls />
        <Background />
      </ReactFlow>
    </div>
  );
}
