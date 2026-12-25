



interface Props { children: ReactNode; }


export default function AdminPage({ children }: Props) {

    return (
        <div className="admin_page">

             {children}

        </div>
    )

}
