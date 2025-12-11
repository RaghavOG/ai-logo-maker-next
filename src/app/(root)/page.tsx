'use client'

import React from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { HeroHighlight, Highlight } from '@/components/ui/hero-highlight'
import { ArrowRight, Sparkles } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <HeroHighlight>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          <div className="text-center max-w-4xl mx-auto space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-700 font-medium text-sm mb-4"
            >
              <Sparkles className="w-4 h-4" />
              <span>Powered by Flux-Midjourney-Mix2-LoRA</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-5xl sm:text-6xl md:text-7xl font-bold text-gray-900 leading-tight tracking-tight"
            >
              Create Your <br className="hidden sm:block" />
              <Highlight className="text-black dark:text-white mt-5">
                Perfect Logo
              </Highlight>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed"
            >
              Generate unique, professional logos with our AI-powered platform.
              Perfect for businesses, apps, and websites of all sizes.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
            >
              <Link href="/logogen">
                <Button
                  size="lg"
                  className="bg-gray-900 hover:bg-blue-600 text-white font-semibold h-14 px-8 rounded-full shadow-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl text-lg flex items-center gap-2"
                >
                  Get Started Now <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button
                  variant="outline"
                  size="lg"
                  className="h-14 px-8 rounded-full border-2 border-gray-200 hover:border-gray-900 hover:bg-gray-50 text-gray-900 font-semibold text-lg transition-all duration-300"
                >
                  View Dashboard
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </HeroHighlight>

      {/* Image Showcase Section */}
      <div className="py-24 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {[
              { src: "/hero-img0.png", bg: "bg-white" },
              { src: "/hero-img3.jpeg", bg: "bg-[#4A3C31]" },
              { src: "/hero-img4.jpeg", bg: "bg-[#1B2937]" },
              { src: "/hero-img5.jpeg", bg: "bg-black" },
            ].map((img, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -10 }}
                className={`rounded-3xl overflow-hidden shadow-xl ${img.bg} p-6 aspect-square flex items-center justify-center group cursor-pointer`}
              >
                <Image
                  src={img.src}
                  alt={`Logo Example ${index + 1}`}
                  width={400}
                  height={400}
                  className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110"
                />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  )
}