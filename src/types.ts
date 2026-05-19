export interface PageConfig {
  whatsapp: string;
  videoUrl?: string;
  heroImage?: string;
  theme: {
    primaryColor: string;
    secondaryColor: string;
    fontFamily: string;
    darkMode: boolean;
  };
  hero: {
    headline: string;
    subheadline: string;
    cta: string;
    imagePrompt: string;
    showTrustBadge: boolean;
  };
  features: {
    title: string;
    items: {
      icon: string;
      title: string;
      description: string;
    }[];
  };
  demo?: {
    title: string;
    description: string;
    imageUrl: string;
  };
  pricing?: {
    title: string;
    subtitle: string;
    plans: {
      name: string;
      price: string;
      features: string[];
      featured: boolean;
    }[];
  };
  testimonials?: {
    title: string;
    items: {
      name: string;
      role: string;
      content: string;
      avatar: string;
    }[];
  };
  checkout?: {
    title: string;
    steps: {
      title: string;
      fields: {
        label: string;
        type: string;
        placeholder: string;
      }[];
    }[];
  };
  faq?: {
    title: string;
    items: {
      question: string;
      answer: string;
    }[];
  };
  footer: {
    logo: string;
    links: { label: string; href: string }[];
    copyright: string;
  };
}

export interface LandingPage {
  id: string;
  userId: string;
  name: string;
  slug: string;
  config: PageConfig;
  published: boolean;
  createdAt: any;
  updatedAt: any;
}
