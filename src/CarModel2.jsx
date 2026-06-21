import React, { useRef, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'


function CarModel2() {
  const groupRef = useRef()
  const [model, setModel] = useState(null)

  useEffect(() => {
    const loader = new FBXLoader()
    loader.load(
      '/source/FINAL_MODEL_GM.fbx',
      (fbx) => {
        // Scale and position the model
        fbx.scale.set(1, 1, 1)
        fbx.position.set(0, -0.5, 0)
        fbx.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true
            child.receiveShadow = true
          }
        })
        setModel(fbx)
      },
      (progress) => {
        console.log((progress.loaded / progress.total * 100) + '% loaded')
      },
      (error) => {
        console.error('An error happened while loading the FBX:', error)
      }
    )
  }, [])

  useFrame(() => {
    if (groupRef.current) {
      // Optional: Add animations here
      // For example: groupRef.current.rotation.y += 0.005
    }
  })

  return (
    <group ref={groupRef}>
      {model && <primitive object={model} />}
    </group>
  )
}


export default CarModel2;