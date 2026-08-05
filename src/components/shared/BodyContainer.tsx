interface ContainerProps {
  children: React.ReactNode
}

const BodyContainer = ({ children }: ContainerProps) => {
  return <div className="container max-w-[77%] mx-auto">{children}</div>;
};

export default BodyContainer;
