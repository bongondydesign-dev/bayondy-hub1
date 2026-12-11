interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

/** Panneau de base « verre fumé ». */
export function Card({ children, className = "", hover = false }: CardProps) {
  return (
    <div className={`panel ${hover ? "panel-hover" : ""} ${className}`}>
      {children}
    </div>
  );
}
