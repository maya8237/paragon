/**
 * The shape every language file must satisfy.
 *
 * `en.ts`, `he.ts` and `ja.ts` are all declared `const content: SiteContent`, so a
 * missing or misspelled key in either language is a compile error. This is the
 * mechanism that guarantees every piece of information carried over from the
 * old site exists in both languages.
 *
 * Rule of thumb when extending: add the key here first, then to both language
 * files. Never widen a field to optional just to unblock a translation gap —
 * the gap is the thing the type system is meant to surface.
 */

export type Lang = 'en' | 'he' | 'ja'

/** A link that leaves the site. Rendered with an explicit external affordance. */
export interface ExternalLink {
  label: string
  href: string
}

/** A labelled figure used in the credibility strips. `value` is set in tabular numerals. */
export interface Figure {
  value: string
  label: string
}

/**
 * A photograph carried over from the old site.
 *
 * Only the words live here — the filename is an asset, not copy, so it is
 * mapped in the component. These are content images rather than decoration,
 * so `alt` is required and must describe the photograph, not name it.
 */
export interface PhotoMeta {
  alt: string
  /** Short line set under the plate, in the utility face. Omitted where a nearby heading already names the photo. */
  caption?: string
}

export interface NavItem {
  label: string
  to: string
}

export interface Location {
  /** Node id, shared with the corridor map so hero and contact page stay in sync. */
  id: 'hq' | 'ramla' | 'tlv' | 'ashdod' | 'haifa'
  name: string
  /** Address lines, already ordered for display. */
  address: string[]
  email?: string
  /** Label/number pairs: Tel, Fax, Mobile, and the two TLV desks. */
  phones: { label: string; value: string }[]
}

/** A heading + paragraphs block. The workhorse of every content page. */
export interface Prose {
  heading: string
  paragraphs: string[]
}

export interface PageMeta {
  /** <title> and <h1>. */
  title: string
  /** Meta description and, where shown, the page lede. */
  description: string
}

export interface SiteContent {
  meta: {
    /** Company legal name, used in the footer and structured data. */
    companyName: string
    tagline: string
    /** The tooltip / screen-reader text for switching to each language, in this language. */
    switchTo: Record<Lang, string>
  }

  nav: {
    primary: NavItem[]
    /** Labels for the mega menu's groups and sections; links reuse `primary` and page content. */
    mega: {
      services: string
      partners: string
      company: string
      freight: string
      warehousing: string
      sectors: string
      network: string
      viewAll: string
      overview: string
      servicesBlurb: string
      sectorsBlurb: string
      partnersBlurb: string
      companyBlurb: string
    }
    /** Footer's secondary text nav — mirrors the old site's footer link row. */
    footer: NavItem[]
    skipToContent: string
    breadcrumb: string
    /** The preferences panel behind the gear: title, and the light/dark choice. */
    preferences: string
    appearance: string
    lightMode: string
    darkMode: string
    /** Short label for the header's quote-request button. */
    quote: string
    menu: string
    close: string
    /** Accessible name for the language menu. */
    language: string
  }

  footer: {
    copyright: string
    accessibility: string
    social: { facebook: string; linkedin: string; pinterest: string }
    socialHeading: string
    partnersHeading: string
  }

  common: {
    /** Suffix announced on links that leave the site. */
    externalLink: string
    opensExternalSystem: string
    readMore: string
    backToTop: string
    /** Screen-reader heading for the corridor map. */
    networkMapLabel: string
    networkMapDescription: string
    networkMapContext: { telAviv: string; jerusalem: string; sea: string; israel: string }
    /**
     * Accessible name suffix for a map node on the Contact page, where each
     * node links down to that site's card.
     */
    jumpToLocation: string
    phone: string
    fax: string
    mobile: string
    email: string
    address: string
  }

  home: {
    meta: PageMeta
    hero: {
      /** The logo's slogan, in small capitals above the company name. */
      slogan: string
      /** The company name, the largest line of the hero heading. */
      heading: string
      /** The two intro paragraphs from the old home page, verbatim in substance. */
      lede: string[]
      primaryCta: NavItem
      secondaryCta: NavItem
      /**
       * Quote-request form. The Hebrew site carried a Google Form for this on
       * its home page and the English site did not, so English points at the
       * HubSpot form it already uses for contact — the nearest real equivalent.
       */
      quoteCta: ExternalLink
    }
    /** The five real network nodes rendered by the corridor map. */
    networkNodes: { id: Location['id']; name: string; role: string }[]
    figures: Figure[]
    /**
     * The three service pillars the old home page linked as image tiles. The
     * photographs are those same tiles, returned to the pillars they belonged
     * to — captionless, because the card's own title already names them.
     */
    pillars: { title: string; blurb: string; to: string; imageAlt: string }[]
    certificationsTeaser: { heading: string; blurb: string; cta: NavItem }
    trackingTeaser: { heading: string; blurb: string; cta: NavItem }
    nipponTeaser: { heading: string; blurb: string; cta: NavItem }
    /** The smaller second partner, shown beneath NX: cargo-partner (public/cargo-partner-logo.svg). */
    /** A band on the home page pointing at the industries page. */
    industriesTeaser: { eyebrow: string; heading: string; blurb: string; cta: NavItem }
    cargoPartner: { heading: string; blurb: string; logoAlt: string; cta: ExternalLink }
    /** Short credential chips under the hero calls to action. */
    trust: string[]
    /** Section eyebrows and headings introduced by the redesigned home page. */
    sections: {
      servicesEyebrow: string
      servicesHeading: string
      modesEyebrow: string
      modesHeading: string
      networkEyebrow: string
      networkHeading: string
    }
    /** Closing call-to-action band. */
    cta: { heading: string; blurb: string }
  }

  about: {
    meta: PageMeta
    /** Alt text for the page's hero photograph. */
    heroAlt: string
    profile: Prose
    /** The four sub-headed sections of the company profile. */
    sections: Prose[]
    certifications: {
      heading: string
      blurb: string
      items: ExternalLink[]
    }
    environment: Prose
  }

  scm: {
    meta: PageMeta
    photo: PhotoMeta
    intro: Prose
    /** "Synchronizing Global Operations" — the SCM landing bullets. */
    synchronizing: { heading: string; items: { title: string; body: string }[] }
    onSite: Prose
    whyOnSite: { heading: string; items: string[] }
    consulting: Prose
    framework: { heading: string; items: string[] }
  }

  globalTrade: {
    meta: PageMeta
    photo: PhotoMeta
    intro: Prose
    philosophy: Prose
    insurance: Prose
    /** Cards linking to the four freight-mode pages. */
    modes: { title: string; blurb: string; to: string }[]
    /**
     * Alt text for the photographs banded under each freight-mode heading, in
     * the order they are shown. The filenames are assets and live in the Plate
     * component; only the words belong here.
     */
    ocean: { meta: PageMeta; body: Prose; photoAlts: string[] }
    air: { meta: PageMeta; body: Prose; timeCritical: Prose; photoAlts: string[] }
    dropShipments: { meta: PageMeta; body: Prose; photoAlts: string[] }
    charter: { meta: PageMeta; body: Prose; photoAlts: string[] }
  }

  logistics: {
    meta: PageMeta
    photo: PhotoMeta
    intro: Prose
    center: Prose
    /** Alt text for the two photographs of the centre itself. */
    centerPhotoAlts: string[]
    services: { heading: string; blurb: string; items: string[] }
    closing: Prose
    exhibitions: Prose
    /** Alt text for the special-projects photographs, the barge first. */
    exhibitionsPhotoAlts: string[]
    exhibitionsProcess: { heading: string; items: string[] }
    exhibitionsClosing: string
  }

  tracking: {
    meta: PageMeta
    body: Prose
    parameters: { heading: string; items: string[] }
    cta: ExternalLink
    ctaNote: string
    /** Shown beside the disabled tracking buttons while the system is down. */
    unavailable: string
  }

  nippon: {
    meta: PageMeta
    /** Kept in full colour — the livery is content, not texture. */
    photo: PhotoMeta
    /** Alt text for NX's own logo (public/nx-logo*.png, from nipponexpress.com). */
    logoAlt: string
    body: Prose
    figures: Figure[]
    history: Prose
    warehousing: Prose
    services: { heading: string; items: { title: string; body: string }[] }
    links: ExternalLink[]
  }

  industries: {
    meta: PageMeta
    /** Alt text for the page's hero photograph. */
    heroAlt: string
    intro: Prose
    /** One per sector; `id` is the in-page anchor (/industries#semiconductor). */
    items: {
      id: string
      title: string
      /** One line, for the cards and the home page. */
      blurb: string
      lead: string
      /** Alt text for the sector's photograph. */
      photoAlt: string
      points: { title: string; body: string }[]
    }[]
    /** Why NX Group's own industry teams sit behind these. */
    nx: Prose
  }

  contact: {
    meta: PageMeta
    /** Alt text for the page's hero photograph. */
    heroAlt: string
    intro: string
    locations: Location[]
    form: { heading: string; blurb: string; cta: ExternalLink }
  }

  accessibility: {
    meta: PageMeta
    /** Rewritten for the new site — describes what this build actually does. */
    commitment: Prose
    features: { heading: string; items: string[] }
    /** Documented from the old site's Negishim widget, kept as historical record. */
    browserTips: { heading: string; blurb: string; items: string[] }
    feedback: Prose
  }

  notFound: {
    meta: PageMeta
    body: string
    cta: NavItem
  }
}
