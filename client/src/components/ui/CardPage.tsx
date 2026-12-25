




interface Props { children: ReactNode; }


export default function CardPage({ children }: Props) {

    return (
        <div className="card_page">

             {children}

        </div>
    )

}
