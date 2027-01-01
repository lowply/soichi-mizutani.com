import sizes from 'virtual:image-sizes'

interface PhotoProps {
  src: string
  alt: string
  lazy?: boolean
}

// Renders an image with its intrinsic dimensions so the browser can reserve
// space before it loads.
export const Photo = ({ src, alt, lazy = false }: PhotoProps) => {
  const size = sizes[src]
  return (
    <img
      src={src}
      alt={alt}
      width={size?.[0]}
      height={size?.[1]}
      loading={lazy ? 'lazy' : undefined}
      decoding="async"
    />
  )
}
