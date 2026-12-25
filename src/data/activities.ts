export type ActivityItem = {
    id: string;
    date: string;
    title: string;
    description: string;
    /** Optional photo URL in public/activities/ (e.g. "/activities/my-photo.jpg") */
    photo?: string;
    photoAlt?: string;
    tags?: string[];
};

export const activities: ActivityItem[] = [
    {
        id: "bps-kubu-raya",
        date: "Oct 2026 - Jan 2027",
        title: "Statistical Partner at Statistics Indonesia in Kubu Raya Regency",
        description:
            "Worked as a statistical partner for Statistics Indonesia in Kubu Raya Regency, supporting field data collection, respondent interviews, and data verification for official regional statistical surveys.",
    },
    {
        id: "al-jihad-monitoring-web",
        date: "Oct - Nov 2026",
        title: "Monitoring Web Platform for Al Jihad Islamic Boarding School in Kapuas Hulu",
        description:
            "Built a web platform for Al Jihad Islamic Boarding School in Kapuas Hulu to help staff monitor student activities and teacher records in one place.",
    },
    {
        id: "hki-masjid-nurrudin",
        date: "Jul - Oct 2026",
        title: "Copyright Registration for Nurrudin Mosque Roblox Experience",
        description:
            "Built and published an interactive Islamic learning world on Roblox for the mosque at Muhammadiyah University of Pontianak on July 27, 2026. Officially registered as a computer program with Indonesia's Directorate General of Intellectual Property on October 7, 2026.",
        // TODO: Add activity photo to public/activities/ (e.g. photo: "/activities/hki-announcement.jpg")
        tags: ["HKI", "Thesis", "Roblox"],
    },
    {
        id: "graduation-ump",
        date: "2026",
        title: "Bachelor of Informatics Engineering at Muhammadiyah University of Pontianak",
        description:
            "Graduated from the Faculty of Engineering and Computer Science with a 3.83/4.00 GPA, focusing on software engineering and game development.",
        tags: ["Graduation", "S1", "UMP"],
    },
    {
        id: "magang-diskominfo",
        date: "Nov 2025 - Jan 2026",
        title: "Software Engineering Intern at Pontianak City Communication and Informatics Office",
        description:
            "Worked with the Sectoral Statistics Division to build interactive population visualizations and public web portals, finishing with a Good evaluation.",
        // TODO: Add activity photo to public/activities/ (e.g. photo: "/activities/diskominfo-team.jpg")
        tags: ["Internship", "Demographics", "Government"],
    },
    {
        id: "kalimas-google-maps-mapping",
        date: "Aug - Sep 2025",
        title: "Mapping Kalimas Village on Google Maps",
        description:
            "Mapped hamlet boundaries across Kalimas Village in Sungai Kakap, Kubu Raya, and added public location photos to make local areas easier to find on Google Maps.",
        tags: ["Mapping", "Google Maps", "Community"],
    },
    {
        id: "kalimas-digital-gallery",
        date: "Aug - Sep 2025",
        title: "Kalimas Digital Gallery Web Platform",
        description:
            "Designed and built a community website documenting the history, landscapes, and daily life of Kalimas Village.",
        tags: ["Web Development", "Digital Gallery", "Community"],
    },
    {
        id: "dicoding-courses",
        date: "Oct 2024",
        title: "AI and JavaScript Fundamentals at Dicoding",
        description:
            "Completed Dicoding Indonesia's AI Fundamentals (in partnership with Google Cloud) and JavaScript Programming Fundamentals courses.",
        // TODO: Add activity photo to public/activities/ (e.g. photo: "/activities/dicoding-study.jpg")
        tags: ["Certification", "AI", "JavaScript"],
    },
    {
        id: "web-umkm-pontianak",
        date: "2023",
        title: "Websites for Local Small Businesses in Pontianak",
        description:
            "Helped build web pages for local small businesses in Pontianak so owners could showcase their products and reach customers online.",
        tags: ["Web Development", "UMKM", "Community"],
    },
];
