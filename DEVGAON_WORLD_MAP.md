# Devgaon — World Map and Region Layout

**World target:** 2,500 m × 2,500 m (2.5 km × 2.5 km), with the playable surface bounded at X/Z = −1,250…+1,250 metres. The atlas uses +Z as north and +X as east.

**Current status:** Phase 6 prototype. Region data, connections, terrain sampling, streaming and an in-game top-down atlas are implemented in source. Visual navigation, frame-time, terrain seam and full traversal acceptance remain unverified until the browser build can run.

## Ten regions

| # | Region | Map centre (X, Z metres) | Radius | Environment focus |
|---:|---|---:|---:|---|
| 1 | Main village centre | (0, −18) | 120 m | Laterite lanes, homes, market, panchayat, stalls, well, hand pump, water tower and local transport |
| 2 | Residential outskirts | (−330, −70) | 145 m | Scattered courtyards, kirana, school, clinic, wells, fences and homes |
| 3 | Agricultural and rice fields | (−180, 430) | 180 m | Paddy plots, irrigation channels, pump shed, cooperative store, tractor tracks and fences |
| 4 | Forbidden forest | (420, 180) | 190 m | Dense banyan, neem and bamboo, shrine trail, watch hut and wildlife |
| 5 | Ancient temple complex | (720, −330) | 170 m | Stone sanctum, pillared courtyard, stepped tank, stair access and carved surfaces |
| 6 | Riverside and cremation ground | (220, −820) | 175 m | Monsoon river, banks, ghat steps, bridge, quiet cremation platforms and trees |
| 7 | Abandoned ancestral mansion | (−580, −380) | 155 m | Main courtyard mansion, servants’ wing, stable, overgrown orchard and old transport |
| 8 | Underground temple network | (870, −760), underground layer | 155 m | Entry chamber, pillar hall, offering chamber and flooded crypt |
| 9 | Hills and hidden pathways | (−930, 250) | 190 m | Laterite ridges, rock formations, switchback trails, watch shelter and goats/deer |
| 10 | Flooded outskirts and abandoned settlement | (−700, 900) | 185 m | Floodwater, abandoned houses, raised granary, plank route, banana plants and wetland wildlife |

## Schematic orientation

```text
                         NORTH (+Z)
       WEST (−X)                           EAST (+X)

  [10 Flooded]       [03 Rice Fields]       [04 Forbidden Forest]
       |                    |                       |
  [09 Hills] ------ [02 Residential] ---- [01 Village Centre] --- [05 Temple]
       |                    |                                         |
  [07 Mansion] -------------+                                  [06 Riverside]
                                                                      |
                                                          [08 Underground Temple]

                         SOUTH (−Z)
```

Schematic only; the source coordinates and polyline points in `src/world/DevgaonWorldMap.js` are authoritative.

## Connected route graph

The authored network contains twelve bidirectional road/trail links: hub–outskirts, outskirts–mansion, hub–fields, fields–forest, hub–forest, forest–temple, temple–river (continues across the river bridge), mansion–hills, hills–fields, fields–flooded, river–underground and temple–underground. The river-to-underground path begins on the south bank at the end of the bridge. The shortest-route query is exposed through `VillageSliceWorld.findRouteToRegion(targetRegionId)`. This is a region route graph, not a baked, obstacle-aware navigation mesh.

## World systems

- Elevation: deterministic continuous basin/ridge sampler used by terrain tiles and player grounding.
- Terrain streaming: 256 m tiles; a 5 × 5 neighbourhood is maintained around the player, with denser mesh tessellation near the active tile.
- Spatial partition: 128 m region-scoped cells.
- Visibility: camera frustum and draw-distance culling plus coarse segment/AABB occlusion checks; cell bounds account for larger instanced clusters.
- LOD: high/low instanced vegetation sets switch by camera distance.
- Interiors: regional doors are interactable; opening a door removes its door-panel collision, swings the panel and hides the roof for interior camera visibility.
- Layer transition: the underground network is a separate vertical layer with its own collision and camera blockers, entered/exited through the surface portal.
- Audio: generated ambience gains cross-fade between village, residential, fields, forest, temple, river, ruins, underground, hills and wetland zones.
- World atlas: press **M** in the playable scene to view the ten regions, route graph and current player marker.

## Deliberate prototype limitations

Regional buildings, wildlife and transport are procedural greybox props. Vehicles are not drivable. Animal models are static stand-ins. Region geometry is assembled once and visibility-culled; only terrain tiles are dynamically streamed. The world has no Recast/Detour navigation mesh, streaming asset bundle manager, dynamic water simulation or final authored PBR environment library yet. The current chapter monster retains village-scale collision-resolved pursuit rather than regional navmesh pathfinding.
