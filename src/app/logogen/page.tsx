/* eslint-disable @next/next/no-img-element */
'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import { useAuth } from '@clerk/nextjs'
import { toast } from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Check, Loader2, Download, Plus, Copy, FileImage, Clock } from 'lucide-react'
import { generatePrompt } from "@/app/logogen/_helper"
import { getImagePrompt } from "@/utils/ai-model"
import { GenerationState, LogoFormData } from '@/types'
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Button as MovingButton } from '@/components/ui/moving-border'
import { ImageProvider } from '@/components/ui/provider-selector'

const ProcessStep = ({ title, status }: { title: string; status: 'waiting' | 'loading' | 'completed' | 'error' }) => (
  <div className="flex items-center space-x-4 p-3 rounded-lg transition-colors duration-300">
    {status === 'loading' && (
      <div className="w-8 h-8 flex items-center justify-center bg-blue-50 rounded-full">
        <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
      </div>
    )}
    {status === 'completed' && (
      <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
        <Check className="h-5 w-5 text-green-600" />
      </div>
    )}
    {status === 'waiting' && (
      <div className="w-8 h-8 rounded-full border-2 border-gray-200 bg-white" />
    )}
    {status === 'error' && (
      <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
        <span className="text-red-600 font-bold">!</span>
      </div>
    )}
    <span className={`text-lg font-medium ${status === 'completed' ? 'text-green-700' :
        status === 'error' ? 'text-red-700' :
          status === 'loading' ? 'text-blue-700' : 'text-gray-500'
      }`}>
      {title}
    </span>
  </div>
)

export default function LogoGenPage() {
  const [mounted, setMounted] = useState(false)
  const { userId, isLoaded } = useAuth()
  const [formData, setFormData] = useState<LogoFormData | null>(null)
  const [steps, setSteps] = useState({
    collecting: 'waiting',
    processing: 'waiting',
    generating: 'waiting',
    saving: 'waiting'
  } as Record<string, 'waiting' | 'loading' | 'completed' | 'error'>)
  const [generatedImage, setGeneratedImage] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [generationState, setGenerationState] = useState<GenerationState>({
    prompt: '',
    isGenerating: false,
    retryCount: 0,
    lastAttempt: 0
  })
  const [estimatedTime, setEstimatedTime] = useState<string>('')
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false)

  const router = useRouter()
  const saveLogo = useMutation(api.logo.saveLogo);
  
  // Use refs to break circular dependencies
  const generateImageRef = useRef<((prompt: string) => Promise<void>) | null>(null)
  const resumeImageGenerationRef = useRef<((prompt: string) => Promise<void>) | null>(null)
  const startLogoGenerationRef = useRef<((data: LogoFormData) => Promise<void>) | null>(null)
  const generationStartTimeRef = useRef<number | null>(null)

  const handleSaveLogo = useCallback(async (imageData: string) => {
    // We need to get formData from state or local storage since this might be called async
    const currentFormData = formData || JSON.parse(localStorage.getItem('logoFormData') || '{}');

    if (!currentFormData.title || !userId) return

    try {
      await saveLogo({
        userId,
        name: currentFormData.title || 'Untitled Logo',
        description: currentFormData.description || '',
        base64: imageData,
        styles: {
          colorPalette: currentFormData.customColors || [],
          designIdea: currentFormData.logoStyle || '',
          theme: currentFormData.logoStyle || '',
        },
      })

      setSteps(prev => ({ ...prev, saving: 'completed' }))
      toast.success('Your logo has been generated and saved successfully')
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('Error saving logo:', error.response || error.message || error);
      } else {
        console.error('Error saving logo:', error);
      }
      setSteps(prev => ({ ...prev, saving: 'error' }))
      toast.error('Failed to save the logo. Please try again.')
    }
  }, [formData, userId, saveLogo])

  const generateImage = useCallback(async (prompt: string) => {
    try {
      // Get provider from formData or default to huggingface
      const currentFormData = formData || JSON.parse(localStorage.getItem('logoFormData') || '{}');
      const provider: ImageProvider = currentFormData.provider || 'huggingface';

      const response = await axios.post(
        '/api/generate-image',
        { prompt, provider },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 500000
        }
      )

      const base64ImageWithMime = response.data.imageData
      setSteps(prev => ({ ...prev, generating: 'completed', saving: 'loading' }))

      await handleSaveLogo(base64ImageWithMime)
      setSteps(prev => ({ ...prev, saving: 'completed' }))
      setGeneratedImage(base64ImageWithMime)

      // Calculate actual generation time
      const startTime = generationStartTimeRef.current
      if (startTime) {
        const actualTime = Math.round((Date.now() - startTime) / 1000)
        setEstimatedTime(`${actualTime}s`)
      }

      // Show success animation
      setShowSuccessAnimation(true)
      setTimeout(() => setShowSuccessAnimation(false), 3000)

      setGenerationState(prev => ({
        ...prev,
        isGenerating: false,
        retryCount: 0
      }))

    } catch (error) {
      console.error('Error generating image:', error)
      const errorMessage = axios.isAxiosError(error) 
        ? (error.response?.data?.error || error.message || 'Failed to generate image')
        : (error instanceof Error ? error.message : 'Failed to generate image')
      
      setGenerationState(prev => {
        if (prev.retryCount < 3) {
          setTimeout(() => {
            generateImageRef.current?.(prompt)
          }, 10000)
          toast.error(`Image generation failed. Retrying... (${prev.retryCount + 1}/3)`)
          return {
            ...prev,
            retryCount: prev.retryCount + 1,
            lastAttempt: Date.now()
          }
        } else {
          setError(`Failed to generate the image after multiple attempts: ${errorMessage}`)
          setSteps(prevSteps => ({ ...prevSteps, generating: 'error' }))
          return {
            ...prev,
            isGenerating: false,
            retryCount: 0
          }
        }
      })
    }
  }, [formData, handleSaveLogo])
  
  // Update ref when generateImage changes
  useEffect(() => {
    generateImageRef.current = generateImage
  }, [generateImage])

  const resumeImageGeneration = useCallback(async (prompt: string) => {
    const currentTime = Date.now()
    const lastAttempt = generationState.lastAttempt

    if (lastAttempt && currentTime - lastAttempt < 10000) {
      await new Promise(resolve => setTimeout(resolve, 10000 - (currentTime - lastAttempt)))
    }

    generateImageRef.current?.(prompt)
  }, [generationState.lastAttempt])
  
  // Update ref when resumeImageGeneration changes
  useEffect(() => {
    resumeImageGenerationRef.current = resumeImageGeneration
  }, [resumeImageGeneration])

  const startLogoGeneration = useCallback(async (data: LogoFormData) => {
    setSteps(prev => ({ ...prev, collecting: 'loading' }))
    generationStartTimeRef.current = Date.now()

    try {
      // Simulate collecting info delay for better UX
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSteps(prev => ({ ...prev, collecting: 'completed', processing: 'loading' }))

      const prompt = generatePrompt(data)
      const response = await getImagePrompt(prompt)

      if (!response.prompt || response.error) {
        throw new Error(response.error || 'Failed to generate prompt')
      }

      setSteps(prev => ({ ...prev, processing: 'completed', generating: 'loading' }))

      // Set estimated time based on provider
      const provider = data.provider || 'huggingface'
      const estimatedSeconds = provider === 'openai' ? 15 : 30
      setEstimatedTime(`~${estimatedSeconds}s`)

      setGenerationState(prev => ({
        ...prev,
        prompt: response.prompt,
        isGenerating: true,
        lastAttempt: Date.now()
      }))

      await generateImageRef.current?.(response.prompt)

    } catch (error) {
      console.error('Error in logo generation process:', error)
      setError(error instanceof Error ? error.message : 'An error occurred while processing your request.')
      setSteps({
        collecting: 'error',
        processing: 'error',
        generating: 'error',
        saving: 'error'
      })
    }
  }, [])
  
  // Update ref when startLogoGeneration changes
  useEffect(() => {
    startLogoGenerationRef.current = startLogoGeneration
  }, [startLogoGeneration])

  useEffect(() => {
    setMounted(true)

    const storedData = localStorage.getItem('logoFormData')
    const storedStep = localStorage.getItem('logoGenerationStep')
    const autoStart = localStorage.getItem('autoStartGeneration')

    // If no data or not at step 6, redirect to wizard
    if (!storedData || storedStep !== '6') {
      router.push('/create-logo')
      return
    }

    const parsedData = JSON.parse(storedData)
    setFormData(parsedData)

    const storedSteps = localStorage.getItem('logoGenerationSteps')
    const storedImage = localStorage.getItem('generatedLogoImage')
    const storedGenerationState = localStorage.getItem('logoGenerationState')

    if (storedSteps) setSteps(JSON.parse(storedSteps))
    if (storedImage) setGeneratedImage(storedImage)
    if (storedGenerationState) {
      const parsedState = JSON.parse(storedGenerationState)
      setGenerationState(parsedState)
      if (parsedState.isGenerating && parsedState.prompt) {
        // Use ref to avoid dependency issues
        setTimeout(() => {
          resumeImageGenerationRef.current?.(parsedState.prompt)
        }, 100)
      }
    }

    // Auto-start generation if flag is set
    if (autoStart === 'true') {
      localStorage.removeItem('autoStartGeneration')
      // Use ref to avoid dependency issues
      setTimeout(() => {
        startLogoGenerationRef.current?.(parsedData)
      }, 100)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router])

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('logoGenerationSteps', JSON.stringify(steps))
      if (generatedImage) {
        localStorage.setItem('generatedLogoImage', generatedImage)
      }
    }
  }, [steps, generatedImage, mounted])

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('logoGenerationState', JSON.stringify(generationState))
    }
  }, [generationState, mounted])


  const handleDownload = (format: 'png' | 'jpg' = 'png') => {
    if (!generatedImage) return
    
    const canvas = document.createElement('canvas')
    const img = new Image()
    img.onload = () => {
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(img, 0, 0)
        const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png'
        const quality = format === 'jpg' ? 0.95 : undefined
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = `generated-logo.${format}`
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            URL.revokeObjectURL(url)
            toast.success(`Logo downloaded as ${format.toUpperCase()}`)
          }
        }, mimeType, quality)
      }
    }
    img.src = generatedImage
  }

  const handleCopyPrompt = () => {
    if (generationState.prompt) {
      navigator.clipboard.writeText(generationState.prompt)
      toast.success('Prompt copied to clipboard!')
    }
  }

  const handleStartOver = () => {
    localStorage.removeItem('logoFormData')
    localStorage.removeItem('logoGenerationStep')
    localStorage.removeItem('logoGenerationSteps')
    localStorage.removeItem('generatedLogoImage')
    localStorage.removeItem('logoGenerationState')
    router.push('/create-logo')
  }

  if (!mounted || !isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
          <div className="h-4 w-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gray-50/50">
      <div className="max-w-3xl mx-auto">
        <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-sm overflow-hidden">
          <CardContent className="p-8 sm:p-12">
            <div className="text-center mb-12">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">Generating Your Logo</h1>
              <div className="flex items-center justify-center gap-2 text-gray-500">
                <p>Please wait while our AI works its magic...</p>
                {estimatedTime && steps.generating === 'loading' && (
                  <span className="flex items-center gap-1 text-blue-600 font-medium">
                    <Clock className="w-4 h-4" />
                    {estimatedTime}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-6 max-w-lg mx-auto">
              <ProcessStep title="Collecting Information" status={steps.collecting} />
              <ProcessStep title="Processing Request" status={steps.processing} />
              <ProcessStep title="Generating Image" status={steps.generating} />
              <ProcessStep title="Saving Result" status={steps.saving} />
            </div>

            {generatedImage && (
              <div className={`mt-12 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ${showSuccessAnimation ? 'animate-bounce' : ''}`}>
                {showSuccessAnimation && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="flex justify-center mb-4"
                  >
                    <div className="bg-green-100 text-green-800 px-6 py-3 rounded-full flex items-center gap-2">
                      <Check className="w-5 h-5" />
                      <span className="font-semibold">Logo Generated Successfully!</span>
                    </div>
                  </motion.div>
                )}
                
                <div className="flex justify-center">
                  <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                    <img
                      src={generatedImage}
                      alt="Generated Logo"
                      className="relative w-full max-w-[400px] h-auto object-contain rounded-lg shadow-2xl bg-white"
                    />
                  </div>
                </div>

                {generationState.prompt && (
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Generated Prompt:</span>
                      <Button
                        onClick={handleCopyPrompt}
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2"
                      >
                        <Copy className="w-4 h-4 mr-1" />
                        Copy
                      </Button>
                    </div>
                    <p className="text-sm text-gray-600 break-words">{generationState.prompt}</p>
                  </div>
                )}

                <div className="flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row justify-center gap-3">
                    <MovingButton
                      borderRadius="0.5rem"
                      className="bg-gray-900 text-white border-neutral-200 dark:border-slate-800"
                      onClick={() => handleDownload('png')}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download PNG
                    </MovingButton>
                    <Button
                      onClick={() => handleDownload('jpg')}
                      variant="outline"
                      className="h-12 px-6 rounded-lg border-2 hover:bg-gray-50 text-gray-700 font-medium"
                    >
                      <FileImage className="w-4 h-4 mr-2" />
                      Download JPG
                    </Button>
                  </div>
                  
                  <div className="flex justify-center">
                    <Button
                      onClick={handleStartOver}
                      variant="outline"
                      className="h-12 px-8 rounded-lg border-2 hover:bg-gray-50 text-gray-700 font-medium"
                    >
                      <Plus className="w-4 h-4 mr-2" /> Create New Logo
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-8 text-center p-4 bg-red-50 rounded-xl border border-red-100">
                <p className="text-red-600 font-medium">{error}</p>
                <Button
                  onClick={() => window.location.reload()}
                  variant="link"
                  className="text-red-700 mt-2"
                >
                  Try Again
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
