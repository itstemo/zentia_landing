# Zentia · Rendered fly-in test

## First choice for an accurate result

Request the two fully dressed scenes from the visualization studio, including the saved cutaway and eye-level cameras, linked furniture and plants, material maps, lighting, exposure and finishing settings. The studio can also deliver the shots directly. The current building SKP lacks the furnished apartments.

Keep both views in a single architectural scene. Start above the open apartment. Move the camera toward the living-room opening, lowering to 1.55 m outside the glass before crossing the threshold. Bring the ceiling into view only after the camera is below it. End at the exact camera used for the first interactive panorama. Maintain exposure and color throughout. Render a 6–8 second silent master, 24 fps, with a separate portrait framing. Deliver a still sequence, plus a clean 2:1 spherical panorama at the final eye point and each connected room. The website will scrub frames in either direction and enter the panorama without moving the camera.

## AI feasibility test

Ceiba and exterior inputs are in `assets/source/flight-tests/`. Chaká uses `assets/source/chaka-entry/` with the original 2400 × 1350 cutaway and a 1920 × 1080 capture of the initial panorama without controls. These mappings follow the cutaways and kitchen shapes. Confirm them before publishing.

| Model | First frame | Last frame | Check |
| --- | --- | --- | --- |
| Ceiba | ceiba-start.jpg | ceiba-end.jpg | One bedroom, front terrace, left-hand counter. ISO 1 / Sala Tipo 2. |
| Chaká | chaka-start.jpg | chaka-end.jpg | Two bedrooms, right-hand living and dining area, looking toward kitchen at the end. |
| Exterior | exterior-start.jpg | exterior-end.jpg | Drive aerial to street facade. Confirm roof design and surroundings. |

All three local previews use [Gemini Omni 1.2 Flash](https://aistudio.google.com/docs/omni#first-and-last-frame-interpolation). The initial tests were five seconds at 720p and 24 fps. The HQ masters are ten seconds at 1080p and 24 fps. Both apartments retain 240 frames at 48 fps. The exterior uses frames 0–187 at 48 fps. Stop before the white car enters at frame 191 and disappears near the end of the master. Scroll speed and device decoding determine how many frames the visitor sees.

Review the living room descent in Chaká, the ceiling reveal in Ceiba and the changing street details in the exterior. These are illustrative camera paths. Accurate unrestricted views still require studio panoramas or furnished source scenes.

To re-encode locally from existing masters, run from the project root.

```sh
for id in exterior ceiba chaka; do
  dir=assets/source/flight-tests
  if [ "$id" = chaka ]; then dir=assets/source/chaka-entry; fi
  frames=240
  if [ "$id" = exterior ]; then frames=188; fi
  ffmpeg -y -r 48 -i "$dir/$id-hq.mp4" -frames:v "$frames" -an \
    -c:v libx264 -preset medium -crf 21 -g 12 -keyint_min 12 -sc_threshold 0 \
    -bf 2 -pix_fmt yuv420p -movflags +faststart "src/assets/flights/$id.mp4"
done
```

`node scripts/flight-trial.mjs chaka --hq` prints a dry run using the local input pair. A paid generation requires the explicit `--generate` argument and a server-side GEMINI_API_KEY. Keep credentials out of site code, docs and logs.

### Ceiba prompt

> A single continuous photorealistic architectural visualization. Begin exactly at the supplied elevated cutaway of the one-bedroom apartment. The camera glides gently down toward the terrace in front of the living room, levels at human eye height, then passes through the open sliding doorway toward the dining area. End precisely at the supplied eye-level living-room image looking toward the kitchen. Use a steady dolly, level verticals, a fixed floor plan, constant daylight, the same dark wood cabinetry, grey stone tiles, black frames, fabric sofa and furniture throughout. Only the camera moves. Keep openings, wall thicknesses and furniture positions stable. No people, labels, cuts, dissolves, morphs or added doors.

### Chaká prompt

> Single seamless architectural camera move. Frame one is an open-top scale model. IMMEDIATELY TRUCK THE CAMERA TO THE RIGHT. The target is the entrance on the far RIGHT side, the gray tile floor between the dining chairs and the sofa, at 65 percent across the image from LEFT and 62 percent down. Center the black dining table on the RIGHT, behind the wide rightmost front window and in front of the L shaped kitchen. The entire LEFT half of the apartment including the TV bedroom must leave frame to the LEFT. Descend vertically through the open roof into that right dining and kitchen space. Keep the wooden L-shaped kitchen and black dining table in sight as you tilt up to eye level from beside the sofa, facing the kitchen exactly like the supplied last image. Continuous natural parallax, no cuts or fades. Keep solid walls and windows fixed. No balcony or terrace. Stay inside on the right, never move toward the left bedrooms. No people or text.

### Exterior prompt

> A single photorealistic drone orbit of a stationary apartment building at golden hour. Start exactly at the first aerial image. Glide in a smooth rightward arc around the nearest corner while gently descending from rooftop level to the sidewalk view in the second image. Tilt up gradually to keep the entire building centered and straight verticals. Keep the broad balcony facade on the left and the narrower street facade on the right. Preserve the same number of floors, black window frames, balcony railings, central stair tower, stone entrance wall and roof planting. The palm trees and distant tree canopy show natural parallax. Maintain consistent warm sunlight, textures and realistic reflections. Smooth constant speed with no cuts, dissolves, zoom pulses or time lapse. The building never turns or changes shape. End exactly at the second image. No titles or added signage.

Review in both directions at quarter speed. Reject the shot if a window bends, a partition vanishes, the table changes shape, the camera goes through an opaque wall, or the final frame jumps. If the overhead-to-eye transition drifts, commission a real intermediate view just outside the glazing and test two shorter clips. AI cannot establish the unseen layout or deliver an accurate spherical tour from these frames.
