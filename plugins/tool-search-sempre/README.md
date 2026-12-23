# tool-search-sempre

Mod per Claude Code che mette sempre gli strumenti MCP dietro il tool search.
Nel contesto resta solo il nome di ogni strumento; lo schema completo viene
caricato solo quando Claude lo usa davvero. Così i connettori installati non
consumano token finché non servono. Funziona anche se la variabile
ENABLE_TOOL_SEARCH non è impostata. Gli strumenti integrati di Claude Code non
vengono toccati. Per controllare l'effetto, scrivi /context dentro Claude Code.

## Installazione

Dentro Claude Code (versione 2.1.275 o successiva):

```
/plugin install tool-search-sempre --marketplace carloottaviano/free-claude-code
```

Rispondi `y` per aggiungere il marketplace, poi scegli l'ambito "user" per
averla in tutti i progetti.
