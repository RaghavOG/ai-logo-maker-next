/* eslint-disable @next/next/no-img-element */
'use client'

import React, { useState, useEffect } from 'react'
import { useQuery } from 'convex/react'
import { useAuth } from '@clerk/nextjs'
import { Download, Plus, Loader2 } from 'lucide-react'
import { api } from '../../../convex/_generated/api'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Button as MovingButton } from '@/components/ui/moving-border'
import { useRouter } from 'next/navigation'

type Logo = {
  _id: string
  name: string
  base64: string
  description?: string
  _creationTime: number
}

const LogoCard = ({ logo }: { logo: Logo }) => {
  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = logo.base64
    link.download = `${logo.name || 'logo'}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <Card className="h-full flex flex-col overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 bg-white/80 backdrop-blur-sm border-gray-200/50">
      <CardHeader className="p-4">
        <CardTitle className="text-xl font-semibold truncate text-gray-900">{logo.name || 'Untitled Logo'}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-4">
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-gray-50 border border-gray-100 group">
          <img
            src={logo.base64}
            alt={logo.name}
            className="object-contain w-full h-full transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        {logo.description && (
          <p className="mt-3 text-sm text-gray-500 line-clamp-2">
            {logo.description}
          </p>
        )}
      </CardContent>
      <CardFooter className="flex justify-between items-center p-4 bg-gray-50/50 border-t border-gray-100">
        <span className="text-xs font-medium text-gray-400">
          {new Date(logo._creationTime).toLocaleDateString()}
        </span>
        <Button
          variant="outline"
          size="sm"
          className="flex items-center gap-2 hover:bg-white hover:text-blue-600 transition-colors"
          onClick={handleDownload}
        >
          <Download className="h-4 w-4" />
          Download
        </Button>
      </CardFooter>
    </Card>
  )
}

const LoadingGrid = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
    {[...Array(6)].map((_, i) => (
      <Card key={i} className="h-full border-none shadow-sm">
        <CardHeader className="p-4">
          <Skeleton className="h-6 w-3/4" />
        </CardHeader>
        <CardContent className="p-4">
          <Skeleton className="aspect-square w-full rounded-xl" />
          <Skeleton className="h-4 w-2/3 mt-3" />
        </CardContent>
        <CardFooter className="flex justify-between p-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-24" />
        </CardFooter>
      </Card>
    ))}
  </div>
)

export default function DashboardPage() {
  const { userId, isLoaded } = useAuth()
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
  }, [])

  const logos = useQuery(api.logo.getUserLogos, userId ? { userId } : 'skip')

  if (!mounted || !isLoaded) {
    return (
      <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50/50">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-8 text-gray-900">Your Logos</h1>
          <LoadingGrid />
        </div>
      </div>
    )
  }

  if (!userId) {
    return (
      <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50/50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto">
          <h1 className="text-4xl font-bold mb-4 text-gray-900">Please Sign In</h1>
          <p className="text-xl text-gray-600 mb-8">Sign in to view your generated logos.</p>
        </div>
      </div>
    )
  }

  if (logos === undefined) {
    return (
      <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50/50">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-8 text-gray-900">Your Logos</h1>
          <LoadingGrid />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50/50">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Your Logos</h1>
          <Button
            onClick={() => router.push('/create-logo')}
            className="bg-gray-900 text-white hover:bg-gray-800"
          >
            <Plus className="w-4 h-4 mr-2" /> New Logo
          </Button>
        </div>

        {logos.length === 0 ? (
          <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-none">
            <CardContent className="p-12">
              <div className="text-center">
                <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Plus className="w-10 h-10 text-blue-500" />
                </div>
                <h2 className="text-2xl font-bold mb-4 text-gray-900">No logos yet</h2>
                <p className="text-lg text-gray-500 mb-8 max-w-md mx-auto">
                  Start creating your first logo to see it here. Our AI will help you design something amazing.
                </p>
                <MovingButton
                  borderRadius="0.5rem"
                  className="bg-gray-900 text-white border-neutral-200 dark:border-slate-800"
                  onClick={() => router.push('/create-logo')}
                >
                  Create Your First Logo
                </MovingButton>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {logos.map((logo) => (
              <LogoCard key={logo._id} logo={logo} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
