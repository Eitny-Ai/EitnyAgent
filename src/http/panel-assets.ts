/**
 * ATO-1130: what lets the phone panel (`/panel`, ATO-1128) be added to a
 * phone's home screen and open full screen like an app, without an app
 * store: a web app manifest and the app icon. Strings, like
 * `panel-page.ts`, because `atag` ships as one binary with no files
 * beside it. The icon is the Eitny Agent mark from `assets/logo.svg`,
 * drawn full-bleed (the phone rounds the corners itself).
 */

/** The mark on a full square, so it also works as a maskable icon. */
export const PANEL_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><rect width="640" height="640" fill="#5F4DC4"/><path fill="#fff" d="M302.5 136A184 184 0 1 0 354 500A122.5 122.5 0 0 1 302.5 400ZM303 136A184 184 0 0 1 504 319.2V343.8L303 341.8A121.6 121.6 0 0 0 303 136Z"/></svg>`;

/** 180×180 PNG of the same mark: iOS only takes a PNG `apple-touch-icon`. */
export const PANEL_ICON_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAALQAAAC0CAIAAACyr5FlAAAGD0lEQVR4nOzdvXITVxiH8UPCTFJBw5AqaZMCZtInXWoYWlcwuQpP" +
  "UsNwGencenIBqcwVyIVq0zFpcJV0vNIxO7JXfyFpz573PbvPbzKMAzbY0qPzsSut7r98dpGAbb5KgEAckIgDEnFAIg5IxAGJOCAR" +
  "ByTigEQckIgDEnFAIg5IxAGJOCARByTigEQckIgDEnFAIg5IxAGJOCARByTigEQckIgDEnFAIg5IxAGJOCARByTigEQckIgDEnFA" +
  "Ig5I99P8/PTk4erXpw/sg/Oz9y9Ovl//78PuE5aLjzcfXH7+YHHdfTwf9+ZwqclcQz8C8+r5O/tT+6M7v6+cn12tf32fZmDKceR7" +
  "PfWC2GRx5A/sM1+c/JAOYaFMe0SZ4LSyTxN9eTA4qI/VJ5/kr72a5FgyqTgOmiD6jugjsy+x/6Y340wkjoFZdI7u485XTSOR5uMo" +
  "lUVnSB9pWom0Hcfp6ycFs+gM7GPza5vuo9WDYDZa/PX3L2OUkdmd2h3tOJolYt9kXh23qMk4bMAY8rDeU6kH/Xq52mQfjcVhK4yR" +
  "ppI+O4CRNyDD5SEkH4trSEtx2OPv9E2lMrIik0vHvvm2hpBm4jjiCGYRZVeUbU0xbcThVUZaTy4FB4/UVB8NxFFn+blD8e2o/Tj2" +
  "Q6XwosdRbfm5Q/HBI63P+8TvI3QcEcrIxjiWFb+PuHGUPSg+0Ejn5YP3ETQOxxWoUnxmyayPsOvTiHEELCONeZYk7P4lXBzrs6zh" +
  "ykijzSyZ/cgBj5+GiyPyMYCRZpYs4A8eK45Qi9C+UQePgIvTQHHEXGpsWi6u05isj1CTS6g4QpdRR6jJJUocTZxuqPAqhFA72zhx" +
  "MGzciLNzCRFHu0+kG0mQG8Q/jrAHNrYadTfbCbIyDRDH0wcJPREGD/842lptVDsME2HwcI6D1cYO7jeO84ua2KTs4H6w2HPkYNj4" +
  "It+ZxTOO5l7HUf8b9n38eE4rkc+xbVV/Y+V7E7mNHMwpe3IcX7ma4AFcls+OjyK3aYV9yp4cZxafkaO5pWhyfQR73Vw+I0eLh8xb" +
  "DHog1hz7chzevQYtp5GjtUfhPPdWXtNKc3F4Lp+9bi6HaYVh4wguN9ocL4x/qNnuuj1Gjqa2KkFWGy43GiPHLm09hbE44thl5ieA" +
  "WJBKoV6byYI0kPivzayAOLaY+VKjQxx3rS6S/KaBS/1VQBy3dO/yhEQcmxgz7nDYrcR8xzzK6GPkWGFvspVDHKvr45ykIIq/C9iU" +
  "MHKsryE5+DKSZc999A95uczFc4+j1I1e+s4L8c5wHtPK/N4UvlE+zyGtcwkUDMQTjCH5xDHJd36fHkYOSE5rjhHe+wjFMXJAcouD" +
  "ZUd8bgfBONoRn+e0wrIjOM84mFmCcx052LPE5rxbYfCIzDkOBo/I/I9zMHiE5R+H7+Axw4s57S/EEVIGj5hCxMHKI6Yo51YYPAKK" +
  "EocNHudnV6k63idqh0BnZW3wqD+5sCDdIdYpeyaXUGLFUX9y4eVMO4R7sk/9yYWZRYn4TLC3f16mirjmghL0aYJv/6jXBzOLEjSO" +
  "yosPZpatvv75x99TSMvL61TrYf3o8TcX/3xIuC1uHKliH4+++3a5uP73w/8JG6K/NME2L3XmFw6V9jXwupU6fXBln742XtRkfVTY" +
  "v5y+5ppgtzTzijfbv7x6/m7UIcQWN2xbNoVekPaNvURl27KpsTjSyH3YtqX7J9BeHGl95+Xzt2MkYn8n29qsyTgyS2R9L/5XPJFf" +
  "f3tMH6npOIzdf3kKsOVq2URYfKTW48hWQ0jpRGzxYTuXmfcxhTiy4onQx72Xzy7SFOVnaQw/7rlcfKz8/JI4JhtHp0gldvBths9v" +
  "nc60ouTpZv3sw9XWJl9RKB/POIgtfue2f5nRtc9Xr6u7udbUzRjQHSzvn5JdvbXD569KczXrC+N3dzwXKNuKS01CIg5IxAGJOCAR" +
  "ByTigEQckIgDEnFAIg5IxAGJOCARByTigEQckIgDEnFAIg5IxAGJOCARByTigEQckIgDEnFAIg5IxAGJOCARByTigEQckIgDEnFA" +
  "Ig5IxAGJOCARB6RPAAAA//9peGC4AAAABklEQVQDAEgzAtENDcC1AAAAAElFTkSuQmCC";

export const PANEL_MANIFEST = JSON.stringify(
  {
    name: "Eitny Agent",
    short_name: "Eitny Agent",
    description: "Your agent's chats and approvals, from your phone.",
    id: "/panel",
    start_url: "/panel",
    scope: "/panel",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#5f4dc4",
    icons: [
      { src: "/panel/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" },
      { src: "/panel/icon-180.png", sizes: "180x180", type: "image/png" },
    ],
  },
  null,
  2,
);
