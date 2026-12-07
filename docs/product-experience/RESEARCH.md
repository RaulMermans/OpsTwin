# Competitive and human-centered research

Access date: 2026-12-07. Distinctions: verified capability, observed pattern, research finding, design interpretation, unverified hypothesis.

Existing Codegeist competitive note: `docs/integrations/atlassian/COMPETITIVE_ANALYSIS.md` (JSM WFM, Rovo, process simulators). This file adds UX pattern extraction, not a second market thesis.

## Reference matrix

| Reference | Observed pattern | User problem addressed | Relevance to OpsTwin | Adopt / Adapt / Reject |
|---|---|---|---|---|
| Simio experiment grid + SMORE plots ([workbook ch.3](https://textbook.simio.com/Workbook6/modeling-distance-and-examining-inputsoutputs.html); [whitepaper](https://www.simio.com/whitepapers/simio-intelligent-adaptive-process-digital-twin-optimization-and-experimentation)) | Scenarios as rows; overlapping CI ⇒ not statistically different | Ranking from noisy means | Same as paired CI already in Core | **Adapt:** show interval overlap in Level 1 copy; reject SMORE as a default chart |
| AnyLogic experiments ([features](https://www.anylogic.com/features/)) | Parameter variation, Monte Carlo, optimization as named experiment types | Specialists know which run they launched | Catalog already has OFAT + paired comparison | **Adapt:** name experiment types; **Reject:** 3D/Omniverse, AI model builder, drag-and-drop topology |
| Celonis Process Sphere + Process Simulation ([announcement](https://www.celonis.com/news/article/celonis-announces-next-generation-mri-process-mining-technology-with-process-sphere); [Academy](https://academy.celonis.com/courses/impact-of-process-changes-with-process-simulation-part-2)) | Object-centric map; mined digital twin; side-by-side what-if | See the process, then simulate | We have a fixed two-stage topology | **Adapt:** read-only process strip with volume/routing/staff; **Reject:** arbitrary process mining UI |
| Causal / Lucanet ([acquisition](https://www.lucanet.com/en/insights/company-news/causal-joins-lucanet/); [product](https://causal-2-0.webflow.io/); [Abdaal](https://taimur.me/blog-posts/causal-from-idea-to-acquisition)) | Human-readable formulas; 1-click scenarios; wizards from connected data then deepen | Time-to-value vs power-user modeling | Matches Guided→Advanced | **Adopt:** connected-source first value, then assumptions; **Reject:** silent LLM model generation |
| Anaplan (category) | Driver-based planning, versioned scenarios | Finance owns drivers | CG-7 financial assumptions | **Adapt:** drivers as named, editable assumptions; no new planning engine |
| Linear / Stripe Dashboard / Notion (category patterns) | Sparse nav, contextual actions, dense tables when needed | Cognitive load in enterprise tools | Jira iframe is dense cards | **Adapt:** fewer cards, stronger type hierarchy |
| Atlassian DS + Forge theming ([tokens](https://developer.atlassian.com/platform/forge/design-tokens-and-theming/); [components](https://atlassian.design/components)) | `--ds-*`, Section message, Dynamic table, Form labels | Native Jira | Lab hardcodes Charlie-like tokens, no `view.theme.enable()` | **Adopt:** tokens + Section message; stay Custom UI (not UI Kit rewrite) |
| Nielsen progressive disclosure ([NN/g 2006](https://www.nngroup.com/articles/progressive-disclosure/)) | Core vs secondary; avoid rigid wizards when steps interdepend | First-time vs expert | Assumptions ↔ results are interdependent | **Adopt:** progressive, not staged-only wizard |
| Springer & Thomas, CHI 2019 companion DOI 10.1145/3301275.3302322 | Transparency on demand; too much transparency distracts | Trust vs overload | Technical hashes should not lead | **Adopt:** five-level results hierarchy |
| Amershi et al., CHI 2019 ([MSR](https://www.microsoft.com/en-us/research/blog/guidelines-for-human-ai-interaction-design/)) | Make capabilities clear; support efficient dismissal; explain why; support correction | AI-infused products | Interventions are not a chatbot | **Adopt:** G1, G9, G11; no autonomous action |
| NIST AI RMF 1.0 ([PDF](https://nvlpubs.nist.gov/nistpubs/ai/nist.ai.100-1.pdf)) | Decision-support vs autonomous; tailored explainability | High-stakes ops decisions | Product is DSS only | **Adopt:** human decision configuration |
| WCAG 2.2 AA ([W3C](https://www.w3.org/TR/WCAG22/)) | 4.5:1 text, 3:1 non-text, focus not obscured, keyboard | Accessibility target | Charts need text+table | **Adopt** as design requirement; **not claimed compliant** |

## Design interpretation (not a competitor claim)

OpsTwin’s wedge remains: paired stochastic comparison of human / AI / hybrid interventions with explicit missing evidence inside Jira. UX should look like a **decision workspace with a process strip**, not a DES IDE and not a process-mining MRI.

## Unverified hypotheses

- Reviewers will complete a Jira journey faster if Overview asks for an objective before a source.
- The congested 800-demand recorded experiment is a better first demo than the standalone 100-ticket inconclusive case.
- Host theming will improve perceived nativeness more than adding cards.
