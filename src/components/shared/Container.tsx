// ✅ 
interface ContainerProps {
  children: React.ReactNode
}
const Container = ({ children }: ContainerProps) => {
  return (
    <div className=' container max-w-[80%] mx-auto '>{children}</div>
  )
}

export default Container