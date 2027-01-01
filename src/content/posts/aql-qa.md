---
title: "AQL-QA"
date: 2026-08-01
description: "A question–answer dataset built from archived search pages which are stored in Archive Query Log dataset."
draft: false
pinned: true
category: "Projects"
tags: ["dataset", "information-retrieval", "question-answering"]
image: "./figs/aql-qa-figure.png"
---

> AQL-QA dataset is the project for my bachelor thesis: [Towards Building a Question Answering Dataset from Search Engine Result Pages](https://downloads.webis.de/theses/papers/jiang_2026.pdf)

## Dataset with analysis

- Build a question answering dataset from search engine result pages (SERPs) that were archived in web archives; 553 million of such archived SERPs are collected in the [Archive Query Log](https://github.com/webis-de/archive-query-log), spanning more than two decades across 775 search providers, including Bing, Google, Baidu, and Yandex.
- Our new dataset contains 211K question-answer pairs from 2014 to 2025, mined from four search providers (i.e., Bing, Google, Baidu, and Yandex), and covers four languages (i.e., English, Chinese, German, and Russian).
- This diversity supports use cases, such as training and evaluating multilingual models and studying how answers to time-sensitive questions change over time. Thus, this new dataset is a useful resource for future question answering research.

<iframe class="demo-frame" src="/demos/aql-qa-dataset.html" title="AQL-QA demo: slides about the dataset and its analysis" loading="lazy"></iframe>

[Open full size](/demos/aql-qa-dataset.html)

## Pipeline

- To extract answers within SERPs, we adopt the SERP feature taxonomy of Santos and Lopes that categorizes SERP features, including direct answers, across search providers. Following an initial manual annotation, we use XML-based parsers to locate SERP features and extract direct answers.

<iframe class="demo-frame" src="/demos/aql-qa-construction.html" title="AQL-QA demo: how the dataset was built, step by step" loading="lazy"></iframe>

[Open full size](/demos/aql-qa-construction.html)
