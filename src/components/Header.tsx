'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useAuth, UserButton, SignInButton } from '@clerk/nextjs'
import { useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Menu } from 'lucide-react'

const Header = () => {
  const { userId, isLoaded } = useAuth()
  const [mounted, setMounted] = React.useState(false)

  const data = useQuery(api.user.getUser,
    userId && mounted ? { userId } : "skip"
  )

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const MobileMenu = () => {
    if (!userId) return null;

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-6 w-6 text-gray-800" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 bg-white/80 backdrop-blur-lg border-gray-200">
          <DropdownMenuItem className="text-gray-800 text-lg focus:bg-gray-100">
            Credits Remaining: <span className="text-blue-600 font-bold ml-2">{data?.creditsLeft ?? 0}</span>
          </DropdownMenuItem>
          <DropdownMenuItem className="text-lg ">
            <Link href="/dashboard" className="text-gray-800 w-full">
              Dashboard
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem className="focus:bg-gray-100">
            <span className="text-lg text-gray-800 w-full">
              Profile
            </span>
            <div className="w-full flex justify-center">
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "h-8 w-8 ring-2 ring-blue-100 transition-all duration-300 hover:ring-4"
                  }
                }}
              />
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  if (!isLoaded || !mounted) {
    return (
      <header className='fixed top-0 w-full z-50 px-4 py-3 sm:px-6 lg:px-8 border-b border-gray-200/50 bg-white/60 backdrop-blur-md'>
        <div className='max-w-7xl mx-auto flex items-center justify-between'>
          <Link href="/" className="flex items-center space-x-2">
            <Image src="/logo.jpg" alt="Logo" width={40} height={40} className="rounded-xl sm:w-[40px] sm:h-[40px]" />
            <span className="text-xl font-bold text-gray-900">Logo Genix</span>
          </Link>
        </div>
      </header>
    )
  }

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className='fixed top-0 w-full z-50 px-4 py-3 sm:px-6 lg:px-8 border-b border-gray-200/50 bg-white/60 backdrop-blur-md transition-all duration-300'
    >
      <div className='max-w-7xl mx-auto flex items-center justify-between'>
        <Link href="/" className="flex items-center space-x-2 group">
          <motion.div
            whileHover={{ rotate: 10 }}
            transition={{ duration: 0.3 }}
          >
            <Image src="/logo.jpg" alt="Logo" width={40} height={40} className="rounded-xl sm:w-[40px] sm:h-[40px] shadow-sm" />
          </motion.div>
          <span className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">Logo Genix</span>
        </Link>

        <div className="flex items-center space-x-4">
          {userId ? (
            <>
              {/* Desktop view */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="hidden md:flex items-center gap-2 text-sm font-medium text-gray-600 bg-gray-100/50 px-3 py-1.5 rounded-full border border-gray-200"
              >
                Credits: <span className="text-blue-600 font-bold">{data?.creditsLeft ?? 0}</span>
              </motion.div>
              <Link href="/dashboard" className="hidden md:block">
                <Button className="bg-gray-900 text-white text-sm font-medium py-2 px-4 rounded-full transition-all duration-300 hover:bg-blue-600 hover:shadow-lg hover:-translate-y-0.5">
                  Dashboard
                </Button>
              </Link>
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.05 }}
                className="hidden md:flex items-center"
              >
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: "h-9 w-9 ring-2 ring-gray-100 transition-all duration-300 hover:ring-blue-200"
                    }
                  }}
                />
              </motion.div>

              {/* Mobile menu */}
              <MobileMenu />
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.02 }}
            >
              <SignInButton mode="modal">
                <Button className="bg-gray-900 text-white text-sm font-medium py-2 px-6 rounded-full transition-all duration-300 hover:bg-blue-600 hover:shadow-lg hover:-translate-y-0.5">
                  Log In
                </Button>
              </SignInButton>
            </motion.div>
          )}
        </div>
      </div>
    </motion.header>
  )
}

export default Header