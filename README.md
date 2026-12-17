# Digitale geletterdheid en AI

Elke pagina staat als Markdown in `content/`. Bewerk het bijbehorende bestand om de tekst te wijzigen. Het bestand `paginas.json` bepaalt de volgorde, titels, afbeeldingen en inhoudsopgaven. Gebruik voor een nieuwe pagina een unieke bestandsnaam en neem die zonder extensie op als `id`. Verwijs met `?pagina=naam` of `?pagina=naam#onderwerp`. Koppen kunnen een anker krijgen met `## Onderwerp {#onderwerp}`.

De enige lezer is `index.html`. Die gebruikt lokaal opgeslagen Marked en DOMPurify. Bekijk de website lokaal met `python -m http.server`. GitHub Pages gebruikt `404.markdown` om oude adressen door te sturen.

## Navigatie

De eerste regel van elk inhoudsbestand bevat de navigatiegegevens in een onzichtbare JSON opmerking. Gebruik dubbele aanhalingstekens. Het veld `tags` is de groep, `parent_tag` is het pad van de cursus naar de directe ouder, met bestandsnamen zonder extensie. De cursus zelf heeft een leeg pad. Het nummer `order` bepaalt de leesvolgorde. Gebruik bijvoorbeeld voor een prompt het pad `index/2_basisvaardigheden/21_prompting`. Bij verplaatsen van een ouder pas je ook de paden van de onderliggende pagina’s aan. GitHub Pages leest de gegevens uit de bestanden bij iedere publicatie via `tags.json`.

De [oorspronkelijke cursus](https://sites.google.com/view/dgai2026/homepage) bepaalt de relaties tussen de 37 zichtbare menuonderdelen. De zeven thema’s vallen onder de cursus. Bronnen vormt met zijn vier onderliggende pagina’s het blok Onderzoek. De twintig oorspronkelijke prompts horen bij 2.1 Prompting.

De overige twaalf pagina’s zijn inhoudelijk ingedeeld. Leerdoelen hoort bij de cursus. De modulebeschrijving behandelt leren met AI en hoort bij les 3. De vier onderwerpen ethiek, regelgeving, maatschappelijke impact en duurzaamheid horen bij les 4. Onderwijsontwikkelaar is een prompt. Studentinstructie, toetsplan casus en de drie handleidingen staan bij Toetsing. De twee instructies voor het schrijven van een beoordelingshandleiding hangen onder de beoordelaarshandleiding.
