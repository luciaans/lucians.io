"use client";

import { useGlobal } from "../../context-providers/global-provider";
import { useState } from "react";
import { motion, useMotionTemplate, useReducedMotion, useSpring, useTransform } from "framer-motion";
import Image from "next/image";
import Toolkit from "./toolkit";

const spring = { stiffness: 230, damping: 26 };

function InteractiveTiltCard() {
    const [imgSrc, setImgSrc] = useState("/kiki-portrait.jpg");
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
                                Nama lengkap saya Sayyid M. Rizqi R. Al Qadrie. Teman dan rekan kerja memanggil saya
                                Kiki. Di internet, saya dikenal sebagai Lucians. Saya tinggal di Kalimantan Barat dan
                                bekerja di bidang pengembangan perangkat lunak.
                            </p>
                            <p>
                                Selama kuliah di jurusan Teknik Informatika, saya mulai tertarik pada analisis data.
                                Saat magang di Diskominfo Kota Pontianak, saya belajar menyajikan data kependudukan agar
                                warga lebih mudah memahami kondisi wilayah mereka.
                            </p>
                            <p>
                                Saya senang mencari pola dalam data dan memikirkan cara memanfaatkannya dalam sebuah
                                aplikasi. Saya juga tertarik pada kecerdasan buatan, terutama untuk membantu orang
                                menemukan informasi yang mereka butuhkan.
                            </p>
                            <p>
                                Saya suka menjelajahi berbagai genre musik dan mengenal karya seorang musisi dari satu
                                album ke album berikutnya. Saat menulis kode, musik membantu saya tetap fokus.
                            </p>
                        </>
                    ) : (
                        <>
                            <p>
                                My full name is Sayyid M. Rizqi R. Al Qadrie. Friends and colleagues call me Kiki, and I
                                go by Lucians online. I live in West Borneo, Indonesia, where I work as a software
                                engineer.
                            </p>
                            <p>
                                I became interested in data analysis while studying Informatics Engineering. During my
                                internship at Diskominfo Kota Pontianak, I learned how to present population data in
                                ways that helped residents understand their own neighborhoods.
                            </p>
                            <p>
                                I enjoy spotting patterns in data and figuring out how to put them to use in software.
                                I’m also curious about how artificial intelligence can help people find the information
                                they need.
                            </p>
                            <p>
                                I love exploring different genres of music and getting to know an artist through their
                                albums. When I’m writing code, music helps me stay focused.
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
