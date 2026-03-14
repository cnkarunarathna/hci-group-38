"use client";

import Link from "next/link";
import { motion, Variants, useInView, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
	ArrowRight,
	CheckCircle2,
	Compass,
	HeartHandshake,
	Layers,
	Lightbulb,
	Shield,
	Sparkles,
	Users,
} from "lucide-react";

const fadeUp: Variants = {
	hidden: { opacity: 0, y: 30 },
	visible: {
		opacity: 1,
		y: 0,
		transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
	},
};

const stagger: Variants = {
	hidden: { opacity: 0 },
	visible: {
		opacity: 1,
		transition: { staggerChildren: 0.12, delayChildren: 0.1 },
	},
};

function StatCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
	const ref = useRef<HTMLSpanElement | null>(null);
	const inView = useInView(ref, { once: true, margin: "-80px" });
	const progress = useMotionValue(0);
	const rounded = useTransform(progress, (v) => Math.round(v));
	const [display, setDisplay] = useState(0);

	useEffect(() => {
		if (!inView) return;

		const controls = animate(progress, value, { duration: 1.6, ease: "easeOut" });
		const unsubscribe = rounded.on("change", (v) => setDisplay(v));

		return () => {
			controls.stop();
			unsubscribe();
		};
	}, [inView, progress, rounded, value]);

	return (
		<span ref={ref}>
			{display}
			{suffix}
		</span>
	);
}

export default function AboutPage() {
	return (
		<div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 overflow-x-hidden">
			<main>
				<section className="relative py-20 sm:py-28 lg:py-32 overflow-hidden bg-white dark:bg-zinc-950">
					<div className="absolute inset-0 -z-10">
						<div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(251,146,60,0.18),transparent)] dark:bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(251,146,60,0.08),transparent)]" />
						<div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-size-[56px_56px]" />
					</div>

					<motion.div
						variants={stagger}
						initial="hidden"
						animate="visible"
						className="container mx-auto px-4 sm:px-8"
					>
						<motion.div variants={fadeUp} className="max-w-3xl">
							<Badge className="mb-5 bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 border-orange-200/60 dark:border-orange-800/40 uppercase tracking-wider text-xs px-4 py-1.5">
								About VizuRoom
							</Badge>
						</motion.div>

						<motion.h1
							variants={fadeUp}
							className="max-w-4xl text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] text-zinc-900 dark:text-zinc-50"
						>
							Helping designers turn ideas into
							<span className="text-transparent bg-clip-text bg-linear-to-r from-orange-600 via-amber-500 to-orange-500">
								{" "}
								immersive room experiences
							</span>
						</motion.h1>

						<motion.p
							variants={fadeUp}
							className="mt-6 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed"
						>
							VizuRoom was built to bridge the gap between quick 2D planning and realistic 3D presentation.
							Our mission is simple: make interior design workflows faster, clearer, and more client-friendly.
						</motion.p>

						<motion.div variants={fadeUp} className="mt-9 flex flex-col sm:flex-row gap-4">
							<Link href="/register">
								<Button
									size="lg"
									className="group w-full sm:w-auto bg-linear-to-r from-orange-600 to-amber-500 text-white hover:from-orange-700 hover:to-amber-600 border-0 font-semibold px-8"
								>
									Join as Designer
									<ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
								</Button>
							</Link>
							<Link href="/marketplace">
								<Button
									size="lg"
									variant="outline"
									className="w-full sm:w-auto border-zinc-300 dark:border-zinc-700"
								>
									Explore Marketplace
								</Button>
							</Link>
						</motion.div>
					</motion.div>
				</section>

				<section className="py-16 sm:py-20 bg-zinc-900">
					<div className="container mx-auto px-4 sm:px-8">
						<motion.div
							variants={stagger}
							initial="hidden"
							whileInView="visible"
							viewport={{ once: true, margin: "-80px" }}
							className="grid grid-cols-2 md:grid-cols-4 gap-4"
						>
							{[
								{ label: "Designs Created", value: 1200, suffix: "+" },
								{ label: "Furniture Models", value: 50, suffix: "+" },
								{ label: "Designer Teams", value: 80, suffix: "+" },
								{ label: "Usability Score", value: 99, suffix: "%" },
							].map((stat) => (
								<motion.div
									key={stat.label}
									variants={fadeUp}
									className="rounded-2xl border border-zinc-800 bg-zinc-900/70 px-4 py-6 text-center"
								>
									<p className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
										<StatCounter value={stat.value} suffix={stat.suffix} />
									</p>
									<p className="mt-2 text-sm text-zinc-400">{stat.label}</p>
								</motion.div>
							))}
						</motion.div>
					</div>
				</section>

				<section className="py-20 sm:py-24 bg-zinc-50 dark:bg-zinc-950/60">
					<div className="container mx-auto px-4 sm:px-8">
						<motion.div
							variants={stagger}
							initial="hidden"
							whileInView="visible"
							viewport={{ once: true, margin: "-80px" }}
							className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start"
						>
							<motion.div variants={fadeUp}>
								<Badge className="mb-4 bg-zinc-100 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 border-zinc-200 dark:border-zinc-800 uppercase tracking-wider text-xs px-4 py-1.5">
									Our Story
								</Badge>
								<h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
									Built for real showroom conversations
								</h2>
								<p className="mt-5 text-zinc-600 dark:text-zinc-400 leading-relaxed text-lg">
									Traditional room design tools are either too technical or too static. VizuRoom combines practical
									furniture editing with presentation-quality visual output, so teams can design and sell in the same
									conversation.
								</p>
								<p className="mt-4 text-zinc-600 dark:text-zinc-400 leading-relaxed">
									Every interaction is shaped by HCI principles: predictable feedback, undo-friendly workflows, and clear
									controls that reduce cognitive load for both new and experienced designers.
								</p>
							</motion.div>

							<motion.div variants={fadeUp} className="rounded-3xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-xl shadow-zinc-900/5 dark:shadow-black/20">
								<h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">What makes us different</h3>
								<div className="mt-6 space-y-4">
									{[
										"Instant sync between 2D room layouts and 3D previews",
										"Simple controls designed for in-store productivity",
										"Portfolio-friendly design saving and revisiting",
										"Accessible UI decisions for inclusive day-to-day use",
									].map((point) => (
										<div key={point} className="flex items-start gap-3">
											<CheckCircle2 className="h-5 w-5 text-orange-500 mt-0.5 shrink-0" />
											<p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{point}</p>
										</div>
									))}
								</div>
							</motion.div>
						</motion.div>
					</div>
				</section>

				<section className="py-20 sm:py-24 bg-white dark:bg-zinc-950">
					<div className="container mx-auto px-4 sm:px-8">
						<motion.div
							variants={stagger}
							initial="hidden"
							whileInView="visible"
							viewport={{ once: true, margin: "-80px" }}
							className="text-center max-w-2xl mx-auto mb-12"
						>
							<motion.div variants={fadeUp}>
								<Badge className="mb-4 bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 border-orange-200/60 dark:border-orange-800/40 uppercase tracking-wider text-xs px-4 py-1.5">
									Core Principles
								</Badge>
							</motion.div>
							<motion.h2 variants={fadeUp} className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
								The values behind our product
							</motion.h2>
						</motion.div>

						<motion.div
							variants={stagger}
							initial="hidden"
							whileInView="visible"
							viewport={{ once: true, margin: "-60px" }}
							className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
						>
							{[
								{
									title: "Clarity First",
									desc: "Interfaces should explain themselves. We reduce guesswork with visible feedback and simple controls.",
									icon: Compass,
								},
								{
									title: "Design with Confidence",
									desc: "Undo-friendly interactions and instant previews let designers iterate fearlessly.",
									icon: Shield,
								},
								{
									title: "Collaborative Flow",
									desc: "Built for live client sessions where speed and clear communication matter.",
									icon: HeartHandshake,
								},
								{
									title: "Continuous Innovation",
									desc: "We evolve rapidly through usability insights and practical field feedback.",
									icon: Lightbulb,
								},
							].map((item) => (
								<motion.div key={item.title} variants={fadeUp} whileHover={{ y: -6 }}>
									<Card className="h-full border-zinc-200/70 dark:border-zinc-800/70 bg-zinc-50 dark:bg-zinc-900/60">
										<CardHeader>
											<div className="w-11 h-11 rounded-xl bg-linear-to-br from-orange-500 to-amber-400 flex items-center justify-center mb-3">
												<item.icon className="h-5 w-5 text-white" />
											</div>
											<CardTitle className="text-xl">{item.title}</CardTitle>
										</CardHeader>
										<CardContent>
											<p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
										</CardContent>
									</Card>
								</motion.div>
							))}
						</motion.div>
					</div>
				</section>

				<section className="py-20 sm:py-24 bg-zinc-950">
					<div className="container mx-auto px-4 sm:px-8">
						<motion.div
							initial={{ opacity: 0, scale: 0.96 }}
							whileInView={{ opacity: 1, scale: 1 }}
							transition={{ duration: 0.7 }}
							viewport={{ once: true }}
							className="rounded-3xl p-8 sm:p-12 lg:p-14 border border-zinc-800 bg-linear-to-br from-zinc-900 to-zinc-950 relative overflow-hidden"
						>
							<div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-orange-500/10 blur-3xl" />
							<div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" />

							<div className="relative max-w-2xl">
								<Badge className="mb-5 bg-orange-500/10 text-orange-300 border-orange-500/20 uppercase tracking-wider text-xs px-4 py-1.5">
									Build With Us
								</Badge>
								<h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
									Ready to design smarter with your team?
								</h2>
								<p className="mt-4 text-zinc-400 text-lg leading-relaxed">
									Whether you manage a showroom or design interiors for clients daily, VizuRoom helps you deliver
									faster decisions and more confident presentations.
								</p>

								<div className="mt-8 flex flex-col sm:flex-row gap-4">
									<Link href="/register">
										<Button className="w-full sm:w-auto bg-linear-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white border-0 px-8 py-6 text-base font-semibold">
											Create Account
										</Button>
									</Link>
									<Link href="/editor">
										<Button
											variant="outline"
											className="w-full sm:w-auto border-zinc-600 text-zinc-300 hover:text-white hover:bg-zinc-800 px-8 py-6 text-base"
										>
											Open Editor
										</Button>
									</Link>
								</div>

								<div className="mt-8 flex flex-wrap gap-5 text-sm text-zinc-400">
									<span className="inline-flex items-center gap-2">
										<Layers className="h-4 w-4 text-orange-400" />
										Real-time 2D/3D workflow
									</span>
									<span className="inline-flex items-center gap-2">
										<Users className="h-4 w-4 text-orange-400" />
										Team-ready design process
									</span>
									<span className="inline-flex items-center gap-2">
										<Sparkles className="h-4 w-4 text-orange-400" />
										HCI-driven interactions
									</span>
								</div>
							</div>
						</motion.div>
					</div>
				</section>
			</main>
		</div>
	);
}
