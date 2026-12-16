AWS Japanese mode uses Japanese technical vocabulary from the shared terminology registry. The first Japanese alias is the preferred translation; existing Japanese prose is retained rather than converted back to English. English and Myanmar keep their existing terminology behavior.

The same conversion applies to lesson content, service descriptions, diagrams, labs, and Practice/Mock exam prompts, choices and explanations. Official service names, API actions, inline code, links, ARNs, placeholders and named state values remain intact. Answer identities and grading do not change.

`awsOfficialServiceNames.json` contains names from the service catalogue plus compound service names used in prose. Add new official names there when expanding the catalogue. Add technical translations to `awsTechnicalTerms.json` rather than creating separate per-tab replacements.
