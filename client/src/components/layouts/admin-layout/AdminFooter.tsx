




export default function AdminFooter() {
  return (
    <footer className="admin-footer">
      <div className="text text_body flex items_center gap_10 justify_center">
        © {new Date().getFullYear()} Agoura Store Shop
      </div>
      <span className="text text_body"> Administration</span>
    </footer>
  );
}
