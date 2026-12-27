# Knowledge Base

* Repo to store Knowledge Articles
* A GIT Action pipeline will sync the articles pushed into this repo into S3 bucket


## Stage Environment

### Sync Bucket Content 

Run `aws s3 sync articles/ s3://skillhunt-knowledge-base/articles/` to sync bucket content


### List Bucket Content 

Run `aws s3 ls s3://skillhunt-knowledge-base` to view bucket content


## Article checks

Every pull request checks the articles it adds or changes. An unfinished article fails.

Start each article with its details in a comment, then the main heading. The site hides the comment. Don't use `---` lines for this, because the site shows them as text.

```markdown
<!--
title: "Mastering Java Records: A Beginner's Guide"
description: Learn how Java records replace boilerplate classes, with examples you can copy and run.
topic: Java
tags: [java, records]
level: beginner
date: 2027-01-05
-->

# Mastering Java Records: A Beginner's Guide
```

| Checked | Rule |
| --- | --- |
| `title` | Required, up to 65 characters. Use quotes if it contains a colon |
| `description` | Required, 50 to 160 characters |
| `topic`, `tags` | Required. `tags` is a list |
| `level`, `date` | Optional. `beginner`, `intermediate` or `advanced`, and `YYYY-MM-DD` |
| Main heading | Exactly one `# ` heading |
| Links | Full `https://` addresses that exist. A site that blocks the check gives a warning only |
| Drafts | No `TBD`, `TODO:` or similar, no empty sections, at least 200 words outside code |

When you edit an article that is already published, problems it had before are warnings. New problems fail, and so does placeholder text.

To check an article before you push (needs Node 22):

```bash
npm --prefix tools/check-articles ci
node tools/check-articles/cli.js articles/my_guide.md
```
