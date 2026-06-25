export interface ProfileData {
  name: string;
  title: string;
  about: string;
  email: string;
  phone: string;
  location: string;
  github: string;
  linkedin: string;
  profileImageUrl: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  projectUrl: string;
  techStack: string; // comma separated
}

export const DEFAULT_PROFILE: ProfileData = {
  name: "Your Name",
  title: "Professional Title",
  about: "Write a short bio about yourself here. Describe your skills and experiences.",
  email: "hello@example.com",
  phone: "+1 234 567 890",
  location: "Global",
  github: "https://github.com/",
  linkedin: "https://linkedin.com/",
  profileImageUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=600&auto=format&fit=crop"
};
