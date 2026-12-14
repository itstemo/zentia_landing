# Zentia · Rendered fly-in test

## First choice for an accurate result

Request the two fully dressed scenes from the visualization studio, including the saved cutaway and eye-level cameras, linked furniture and plants, material maps, lighting, exposure and finishing settings. The studio can also deliver the shots directly. The current building SKP lacks the furnished apartments.

Keep both views in a single architectural scene. Start above the open apartment. Move the camera toward the living-room opening, lowering to 1.55 m outside the glass before crossing the threshold. Bring the ceiling into view only after the camera is below it. End at the exact camera used for the first interactive panorama. Maintain exposure and color throughout. Render a 6–8 second silent master, 24 fps, with a separate portrait framing. Deliver a still sequence, plus a clean 2:1 spherical panorama at the final eye point and each connected room. The website will scrub frames in either direction and enter the panorama without moving the camera.

## AI feasibility test

Local inputs are in the ignored folder `assets/source/flight-tests/`. Each pair is a 1920 × 1080 export of the studio originals. These mappings follow the cutaways and kitchen shapes. Confirm them before publishing.

| Model | First frame | Last frame | Check |
| --- | --- | --- | --- |
| Ceiba | ceiba-start.jpg | ceiba-end.jpg | One bedroom, front terrace, left-hand counter. ISO 1 / Sala Tipo 2. |
| Chaká | chaka-start.jpg | chaka-end.jpg | Two bedrooms, front-right living area, kitchen at the back. ISO 2 / Sala Tipo 1. |
| Exterior | exterior-start.jpg | exterior-end.jpg | Drive aerial to street facade. Confirm roof design and surroundings. |

All three local previews use [Gemini Omni 1.2 Flash](https://aistudio.google.com/docs/omni#first-and-last-frame-interpolation). The initial tests were five seconds at 720p and 24 fps. The HQ masters are ten seconds at 1080p and 24 fps. Each silent web copy retains all 240 frames at 48 fps over five seconds. Scroll speed and device decoding determine how many frames the visitor sees.

Review the window crossing in Chaká, the ceiling reveal in Ceiba and the changing street details in the exterior. These are illustrative camera paths. Accurate unrestricted views still require studio panoramas or furnished source scenes.

To re-encode locally from existing masters, run from the project root.

```sh
for id in exterior ceiba chaka; do
  ffmpeg -y -r 48 -i "assets/source/flight-tests/$id-hq.mp4" -an \
    -c:v libx264 -preset medium -crf 21 -g 12 -keyint_min 12 -sc_threshold 0 \
    -bf 2 -pix_fmt yuv420p -movflags +faststart "src/assets/flights/$id.mp4"
done
```

`node scripts/flight-trial.mjs chaka --hq` prints a dry run using the local input pair. A paid generation requires the explicit `--generate` argument and a server-side GEMINI_API_KEY. Keep credentials out of site code, docs and logs.

### Ceiba prompt

> A single continuous photorealistic architectural visualization. Begin exactly at the supplied elevated cutaway of the one-bedroom apartment. The camera glides gently down toward the terrace in front of the living room, levels at human eye height, then passes through the open sliding doorway toward the dining area. End precisely at the supplied eye-level living-room image looking toward the kitchen. Use a steady dolly, level verticals, a fixed floor plan, constant daylight, the same dark wood cabinetry, grey stone tiles, black frames, fabric sofa and furniture throughout. Only the camera moves. Keep openings, wall thicknesses and furniture positions stable. No people, labels, cuts, dissolves, morphs or added doors.

### Chaká prompt

> One continuous photorealistic architectural camera move. Begin at the supplied two-bedroom cutaway. Approach the living area at the front right of the cutaway, descend to eye level outside its glazing and continue through the existing opening, facing the dining space and rear kitchen. Match the supplied final frame exactly. Keep the two bedrooms and bathrooms fixed. Preserve the original grey floor, dark cabinetry, black metal framing, sofa, side walls, lighting and shadows. Move at constant speed with straight verticals and a level horizon. The architecture is static. No changes to the windows, doors, ceiling height or furniture. No cuts, fades, extra openings, people or text.

### Exterior prompt

> A single photorealistic drone orbit of a stationary apartment building at golden hour. Start exactly at the first aerial image. Glide in a smooth rightward arc around the nearest corner while gently descending from rooftop level to the sidewalk view in the second image. Tilt up gradually to keep the entire building centered and straight verticals. Keep the broad balcony facade on the left and the narrower street facade on the right. Preserve the same number of floors, black window frames, balcony railings, central stair tower, stone entrance wall and roof planting. The palm trees and distant tree canopy show natural parallax. Maintain consistent warm sunlight, textures and realistic reflections. Smooth constant speed with no cuts, dissolves, zoom pulses or time lapse. The building never turns or changes shape. End exactly at the second image. No titles or added signage.

Review in both directions at quarter speed. Reject the shot if a window bends, a partition vanishes, the table changes shape, the camera goes through an opaque wall, or the final frame jumps. If the overhead-to-eye transition drifts, commission a real intermediate view just outside the glazing and test two shorter clips. AI cannot establish the unseen layout or deliver an accurate spherical tour from these frames.
