import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { DataService } from '../../services/data.service';
import { ClinicVideo } from '../../models/media.model';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../services/seo.service';
import { StructuredDataService } from '../../services/structured-data.service';
import {
  BreadcrumbComponent,
  BreadcrumbItem,
} from '../../components/breadcrumb/breadcrumb.component';
import { PrefetchOnHoverDirective } from '../../directives/prefetch-on-hover.directive';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, BreadcrumbComponent, NgOptimizedImage, PrefetchOnHoverDirective],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class AboutPage {
  private seo = inject(SeoService);
  private structuredData = inject(StructuredDataService);

  /** Admin-uploaded clinic videos (snapshotted to assets/data/videos.json). */
  readonly videos = toSignal(
    inject(DataService).getVideos().pipe(catchError(() => of([] as ClinicVideo[]))),
    { initialValue: [] as ClinicVideo[] },
  );

  /** CSS aspect-ratio from the stored resolution; 16/9 until known. */
  ratio(v: ClinicVideo): string {
    return v.width && v.height ? `${v.width} / ${v.height}` : '16 / 9';
  }

  videoType(url: string): string {
    return url.toLowerCase().endsWith('.mp4') ? 'video/mp4' : 'video/webm';
  }

  readonly breadcrumbs: BreadcrumbItem[] = [
    { label: 'Home', path: '/' },
    { label: 'About', path: '/about' },
  ];

  constructor() {
    this.seo.set({
      title: 'About — Our Faisalabad Dental Clinic',
      description:
        'Meet The Perfect Smile — a Faisalabad dental clinic led by Dr. Muhammad Faizan Sheikh, a multi-disciplinary specialist with diplomas and certificates in Crown & Bridge, Orthodontics & Implantology.',
      path: '/about',
      keywords: [
        'best dentist in Faisalabad',
        'best dentist near me',
        'dental clinic near D Ground',
        'dental clinic Satyana Road',
        'multi-specialist dentist Faisalabad',
        'Dr Muhammad Faizan Sheikh dentist',
        'family dental clinic FSD',
      ],
    });
    this.structuredData.setBreadcrumb(this.breadcrumbs);
  }

  values = [
    {
      n: '01',
      title: 'Compassion',
      desc: 'We treat every patient like family — with patience, empathy, and dignity.',
    },
    {
      n: '02',
      title: 'Excellence',
      desc: 'We obsess over the details. From margin fit to shade, every step is precise.',
    },
    {
      n: '03',
      title: 'Integrity',
      desc: 'Honest treatment plans. No upselling. No surprises on the invoice.',
    },
    {
      n: '04',
      title: 'Innovation',
      desc: 'We invest in the best technology so you get the best clinical outcome.',
    },
  ];
  why = [
    {
      icon: 'fa-graduation-cap',
      title: 'Multi-Disciplinary Specialist',
      desc: 'Three diplomas and certificates — Crown & Bridge, Orthodontics, Implantology — under one roof.',
    },
    {
      icon: 'fa-shield-virus',
      title: 'Strict Sterilization',
      desc: 'Hospital-grade autoclave & single-use disposables.',
    },
    {
      icon: 'fa-clipboard-check',
      title: 'Transparent Pricing',
      desc: 'Detailed quotes upfront. No hidden charges.',
    },
    {
      icon: 'fa-heart',
      title: 'Gentle, Honest Care',
      desc: 'Every option explained, no upselling, no pressure.',
    },
    {
      icon: 'fa-clock',
      title: 'On-Time Appointments',
      desc: 'We respect your time as much as our own.',
    },
    {
      icon: 'fa-credit-card',
      title: 'Flexible Payment Plans',
      desc: 'Comfortable instalments on major treatments.',
    },
  ];
  awards = [
    'BDS Qualified',
    'Dip. Crown & Bridge',
    'C. Orthodontics',
    'C. Implantology',
    'Member PMDC',
    'Pakistan Dental Association',
  ];
}
