# SentenceBuilder

A React-based educational web application for building grammatically correct sentences from predefined lexical resources.  
The project was created as part of coursework focused on working with sentence structure, lexical categories, and frontend state management.

## Overview

The application allows the user to construct sentences using available grammatical elements such as:

- nouns
- pronouns
- adjectives
- verbs

The interface is divided into pages and components responsible for separate parts of a sentence.  
State management is handled with Redux Toolkit, while navigation is implemented with React Router.  
A local mock API is provided through `json-server`, and the final `db.json` file is generated automatically from separate source JSON files.

## Main features

- building sentence elements from lexical datasets
- working with grammatical categories stored in JSON files
- modular React component structure
- routing between pages
- centralized state management with Redux Toolkit
- local mock backend using `json-server`
- automatic generation of `db.json` from multiple source files

## Tech stack

- React
- Vite
- Redux Toolkit
- React Redux
- React Router DOM
- json-server

## Project structure

```text
src/
  components/       reusable UI components for sentence parts
  pages/            application pages
  redux/            Redux store and slices
  routes/           application routing
  utils/            helper functions
  data/             additional JSON resources

db/
  source lexical resources used to generate db.json
```

## How to run an application

You can run this application by writing in console the following command:
```bash 
npm run start
```
and press Enter. After it out application  will be opened in your browser and you'll see browser window automatically.