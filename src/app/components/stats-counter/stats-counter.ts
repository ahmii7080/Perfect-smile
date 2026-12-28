import {
  Component,
  ElementRef,
  Input,
  OnDestroy,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';

@Component({
  selector: 'app-stats-counter',
  standalone: true,
  imports: [],
  template: ` <span class="counter">{{ display() ?? target }}{{ suffix }}</span> `,
  styles: [
    `
      .counter {
        font-family: 'Fraunces', serif;
        font-weight: 600;
        font-size: clamp(2rem, 4vw, 3rem);
        background: linear-gradient(135deg, #fac775 0%, #ffffff 100%);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        display: inline-block;
      }
    `,
  ],
})
export class StatsCounterComponent implements OnDestroy {
  @Input({ required: true }) target!: number;
  @Input() duration = 1800;
  @Input() suffix = '';

  /** Null until the count-up starts, so the server HTML shows the real target. */
  display = signal<number | null>(null);
  private observer?: IntersectionObserver;
  private started = false;
  private host = inject(ElementRef);

  constructor() {
    // IntersectionObserver + requestAnimationFrame are browser-only globals
    // (undefined in the Node SSR runtime). `afterNextRender` defers all of
    // this to first paint in the browser, so prerender never tries to
    // construct an observer and the build log stays clean.
    afterNextRender(() => {
      // Reduced-motion visitors keep the static final number.
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      this.observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && !this.started) {
              this.started = true;
              this.run();
              this.observer?.disconnect();
            }
          }
        },
        // Start as the first pixel enters view, so the switch from the final
        // number back to 0 is never seen.
        { threshold: 0 },
      );
      this.observer.observe(this.host.nativeElement);
    });
  }

  ngOnDestroy() {
    this.observer?.disconnect();
  }

  private run() {
    const start = performance.now();
    const target = this.target;
    const duration = this.duration;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      this.display.set(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
