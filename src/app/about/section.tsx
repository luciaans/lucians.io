"use client";

import { useGlobal } from "../../context-providers/global-provider";
import { useState } from "react";
import { motion, useMotionTemplate, useReducedMotion, useSpring, useTransform } from "framer-motion";
import Image from "next/image";
import Toolkit from "./toolkit";

const spring = { stiffness: 230, damping: 26 };

function InteractiveTiltCard() {
    const [imgSrc, setImgSrc] = useState("/kiki-portrait-v2.jpg");
    const reducedMotion = useReducedMotion();
    const x = useSpring(0, spring);
    const y = useSpring(0, spring);
    const rotateX = useTransform(y, [-1, 1], [10, -10]);
    const rotateY = useTransform(x, [-1, 1], [-10, 10]);
    const glareX = useTransform(x, [-1, 1], [25, 75]);
    const glareY = useTransform(y, [-1, 1], [25, 75]);
    const glare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, #ffffff40, transparent 80%)`;

    function reset() {
        x.set(0);
        y.set(0);
    }

    return (
        <div
            className="about-portrait"
            onPointerMove={(event) => {
                if (reducedMotion || event.pointerType === "touch") return;
                const rect = event.currentTarget.getBoundingClientRect();
                x.set((2 * (event.clientX - rect.left)) / rect.width - 1);
                y.set((2 * (event.clientY - rect.top)) / rect.height - 1);
            }}
            onPointerLeave={reset}
            onPointerCancel={reset}
        >
            <motion.div
                className="portrait-photo"
                style={reducedMotion ? {} : { rotateX, rotateY }}
                whileHover={reducedMotion ? undefined : { scale: 1.035 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
            >
                <Image
                    src={imgSrc}
                    alt="Sayyid M. Rizqi R. Al Qadrie"
                    fill
                    sizes="(max-width: 760px) min(81vw, 340px), min(32.2vw, 400px)"
                    quality={90}
                    onError={() => setImgSrc("/profile-placeholder.svg")}
                />
                <motion.div className="portrait-glare" aria-hidden="true" style={{ background: glare }} />
            </motion.div>
        </div>
    );
}

export default function AboutPage() {
    const { language } = useGlobal();
    const id = language === "id";

    return (
        <>
            <div className="about-profile">
                <InteractiveTiltCard />
                <div className="about-copy">
                    <h3>
                        {id ? "Halo, saya " : "Hi, I’m "}
                        <em>Kiki.</em>
                    </h3>
                    {id ? (
                        <>
                            <p>
                                Nama lengkap saya Sayyid M. Rizqi R. Al Qadrie. Teman dan rekan kerja biasa manggil
                                Kiki, dan di internet saya pakai nama Lucians. Saya tinggal di Kalimantan Barat,
                                Indonesia, dan bekerja di bidang software engineering.
                            </p>
                            <p>
                                Mulai tertarik sama data analysis sejak kuliah di Teknik Informatika. Waktu magang di
                                Diskominfo Kota Pontianak, saya banyak belajar cara menyajikan data kependudukan biar
                                warga lebih mudah memahami kondisi wilayah sekitar mereka.
                            </p>
                            <p>
                                Saya senang nemuin pola di balik data dan mengubah insight itu jadi solusi software yang
                                benar-benar kepakai. Saya juga suka eksplorasi bagaimana artificial intelligence bisa
                                bantu orang mengakses dan menemukan informasi yang mereka butuhkan.
                            </p>
                            <p>
                                Di luar teknologi, saya suka eksplor berbagai genre musik, mengenal musisi lewat
                                album-albumnya, dan menghabiskan waktu bareng kucing. Musik juga bantu saya tetap fokus
                                saat lagi coding.
                            </p>
                        </>
                    ) : (
                        <>
                            <p>
                                My full name is Sayyid M. Rizqi R. Al Qadrie. Friends and colleagues call me Kiki, and I
                                go by Lucians online. I’m based in West Borneo, Indonesia, where I work as a software
                                engineer.
                            </p>
                            <p>
                                I became interested in data analysis while studying Informatics Engineering. During my
                                internship at Diskominfo Kota Pontianak, I learned how to present population data in
                                ways that helped residents better understand their neighborhoods.
                            </p>
                            <p>
                                I enjoy spotting patterns in data and finding ways to turn those insights into practical
                                software solutions. I’m also curious about how artificial intelligence can help people
                                access and discover the information they need.
                            </p>
                            <p>
                                Outside of technology, I enjoy exploring different music genres, getting to know artists
                                through their albums, and spending time with cats. Music also helps me stay focused
                                while coding.
                            </p>
                        </>
                    )}
                    <div className="about-degree">
                        <strong>{id ? "Teknik Informatika" : "Informatics Engineering"}</strong>
                        <span>{id ? "IPK 3,83/4,00" : "GPA 3.83/4.00"}</span>
                        <div>{id ? "Universitas Muhammadiyah Pontianak" : "Muhammadiyah University of Pontianak"}</div>
                    </div>
                </div>
            </div>
            <Toolkit />
        </>
    );
}
