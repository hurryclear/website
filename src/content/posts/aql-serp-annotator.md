---
title: "AQL-SERP-Annotator"
date: 2026-12-10
description: "A tool for marking features on archived search result pages and designing XPath parsers."
draft: false
pinned: true
category: "Projects"
tags: ["serp", "question-answering"]
---

> It started as a prototype in my thesis. Later I developed it further as a student assistant in the same research group.
> <br>Code: https://github.com/hurryclear/aql-serp-annotator

## The problem and solution

A _search engine result page (SERP)_ is more than a list of links. It often has special blocks, such as a direct answer, those are called _features_. The most common feature might be Google's "Featured Snippet", which is a block that contains a question and a short answer and source link to this answer, those are useful information for building a question-answering dataset. Yet, finding features on SERPs isn't a easy work, as the features are embedded deeply in the SERP HTML code and opening each SERP HTML file and read raw HTML code isn't realistic.

The solution is to mark the features on the SERP HTML page by hand within the new developed annotation tool, then write a [XPath](https://www.w3.org/TR/xpath-31/)-based parser that can find them automatically.

- **Serve real SERP files.** The app serves real SERP files from the Archive Query Log. You can mark blocks on them, and you can test your parsers against them.
- **Mark blocks by hand.** The app shows the page and lets you mark blocks by clicking on them. You can mark multiple blocks, and you can add a label to each block.
- **Test your XPath parsers.** The app lets you write an XPath expression and test it against the marked blocks. It shows how many blocks were found, how many were missed, and how many extra elements the XPath selected.
- **Blocks keep their place.** The app saves each page once, gives every element a number, and never changes the page again. A mark is stored as that number, so it stays correct when other marks are added or removed.
- **Parsers are designed and checked.** The app compares what an XPath finds with the blocks marked by hand. It shows how many blocks were found, how many were missed, and how many extra elements the XPath selected.
- **Collobration with other annotators** Every annotation has a version. If someone else changed it after you opened it, your save is refused. The app tells you, and your changes stay on the screen.

## Animated demo and try it

<iframe class="demo-frame annotation-demo" src="/demos/aql-serp-annotator.html" title="From a search result page to a question-answer pair" loading="lazy"></iframe>

The animation shows the whole idea. Today the app goes as far as finding the block. Getting the answer and its source out of it is not built yet.

Demo you can try (with mock data): https://serp-annotator.hurryclear.com

## Architecture

![The React frontend talks to the FastAPI backend, which uses PostgreSQL, saved page files and the Archive Query Log](./figs/annotator-architecture.svg)

The project began as a Flask app and was rebuilt with a separate frontend and backend.

<!-- ## Tech stack

- Backend: Python, FastAPI, SQLAlchemy
- Database: PostgreSQL, in Docker during development
- Frontend: React, TypeScript, Material UI, Vite
- Tests: pytest, Vitest -->
