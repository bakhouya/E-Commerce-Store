



interface HeaderFormPageProps {title: string; description: string; }

const HeaderFormPage = ({ title, description }: HeaderFormPageProps) => {

    return (
        <header className="page_header">
            <div>
                <h1 className="text fs_xl fw_semibold">{title}</h1>
                <p className="text text_body fs_sm">{description}</p>
            </div>
        </header>
    );

};

export default HeaderFormPage;
