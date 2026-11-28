# Task Helper draft runbook

Use this workflow to fill an existing **private Task Helper draft** from a project you already have. Start by writing the Goal yourself and opening the draft in the browser profile where you created it. Have the project folder path handy.

## Copy-paste prompt for a private working draft

Replace `[PROJECT FOLDER]` with the path to the project you want reviewed. For the Brandshop backend, use `../brandshop-server` from the Task Helper folder.

```text
Open the current draft in Task Helper at http://localhost:3000 and use the existing Goal as the scope and writing style. Review [PROJECT FOLDER] and read docs/Project Dawn Writer Handbook.md in the Task Helper repo for the ideation field requirements.

Update the current private draft in place. Keep my Goal exactly as written and keep any app and chain choices I already made. Fill the required Ideation fields that are blank or contain obvious placeholders. Leave optional fields and the idea check report alone unless I ask for them. If more than one draft could match, ask me which one to use.

Read the project README and the source, configuration, or tests relevant to my Goal. Use actual filenames and existing behavior. If the project already has a running local service, you can check its read-only health endpoint. This job is to fill the draft. Leave implementation, deployments, and changes to the project for a separate request.

Keep the answers short and in plain language. Describe the existing starting input, one practical follow-up, the expertise needed, three real judgment calls and their trade-offs, the workflow phases, constraints, how the inputs will change, and how I will check the result. List the input and final output files the task actually needs. Treat any unverified result as a planned check.

Verify that the same draft shows the completed fields and browser autosave. Leave its status as Draft. Save to MongoDB only if I ask. Tell me what you filled in and flag any facts or app eligibility I still need to verify. Leave Studio alone.
```

## If the idea is for Project Dawn Studio

The handbook limits AI brainstorming to Gemini or Maven and requires you to write every Studio field yourself. Use the prompt above for private project planning outside the Dawn workflow. For a Dawn idea, use this prompt with Gemini or Maven and use the answers to think through your own plan. [Project Dawn Writer Handbook](./Project%20Dawn%20Writer%20Handbook.md#llm-use)

```text
Help me brainstorm my Dawn idea. Here is my Goal and a short summary of the project I am allowed to share: [PASTE YOUR OWN GOAL AND PROJECT SUMMARY]. Ask me questions about my starting files, which app I will spend the most time in, three decisions I expect to make, what files I will change, and how I will verify the outcome. Flag anything that sounds vague or beyond the scope of my Goal. Give me questions and points to consider so I can write the form myself.
```
