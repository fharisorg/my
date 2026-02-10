/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import Admin from './pages/Admin';
import AuthorDetail from './pages/AuthorDetail';
import Authors from './pages/Authors';
import AuthorsPublishers from './pages/AuthorsPublishers';
import BookDetail from './pages/BookDetail';
import Books from './pages/Books';
import FollowedLists from './pages/FollowedLists';
import Home from './pages/Home';
import ListDetail from './pages/ListDetail';
import MyFollowing from './pages/MyFollowing';
import MyLists from './pages/MyLists';
import PublicLists from './pages/PublicLists';
import PublisherDetail from './pages/PublisherDetail';
import Publishers from './pages/Publishers';
import ReviewSuggestions from './pages/ReviewSuggestions';
import Settings from './pages/Settings';
import SuggestEdit from './pages/SuggestEdit';
import ManageAuthors from './pages/ManageAuthors';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Admin": Admin,
    "AuthorDetail": AuthorDetail,
    "Authors": Authors,
    "AuthorsPublishers": AuthorsPublishers,
    "BookDetail": BookDetail,
    "Books": Books,
    "FollowedLists": FollowedLists,
    "Home": Home,
    "ListDetail": ListDetail,
    "MyFollowing": MyFollowing,
    "MyLists": MyLists,
    "PublicLists": PublicLists,
    "PublisherDetail": PublisherDetail,
    "Publishers": Publishers,
    "ReviewSuggestions": ReviewSuggestions,
    "Settings": Settings,
    "SuggestEdit": SuggestEdit,
    "ManageAuthors": ManageAuthors,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};