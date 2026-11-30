import { btn } from "./ui";

export const tourStops = [
  { screen: "home", target: ".reading-feature", title: "Open your first book",
    text: "Try the sample below. Turn a page, select a diagram, or ask for a simpler explanation." },
  { screen: "library", target: ".library-actions", title: "Bring your own pages",
    text: "Import a PDF or make a notebook from photos and pasted notes. Your books stay on this device." },
  { screen: "home", target: ".activity-grid", title: "Choose how to practise",
    text: "Debate an idea, rehearse aloud, test yourself, or turn a drawing into a story in Chill zone." },
  { screen: "sessions", target: ".session-list, .empty-view", title: "Pick up where you left off",
    text: "Your saved work opens here, even offline. For model readiness, open your profile and choose Offline AI setup." },
];

export function mountTour(root: HTMLElement, screen: string, index: number) {
  const stop = tourStops[index];
  if (stop?.screen !== screen) return;
  const target = root.querySelector<HTMLElement>(stop.target);
  if (!target) return;
  const tour = document.createElement("section");
  tour.id = "deskTour";
  tour.setAttribute("aria-labelledby", "tourTitle");
  tour.innerHTML = '<div class="tour-heading"><small>Guided tour · ' + (index + 1) + ' of ' + tourStops.length +
    '</small>' + btn("tour-skip", "Skip tour", "link") + '</div><h2 id="tourTitle" tabindex="-1">' +
    stop.title + '</h2><p>' + stop.text + '</p><div class="tour-actions">' +
    (index ? btn("tour-back", "Back", "soft") : "") +
    btn("tour-next", index + 1 === tourStops.length ? "Finish tour" : "Next", "primary") + '</div>';
  target.classList.add("tour-focus");
  target.before(tour);
}
