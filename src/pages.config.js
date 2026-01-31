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
import Home from './pages/Home';
import Books from './pages/Books';
import BookDetail from './pages/BookDetail';
import Admin from './pages/Admin';
import MyLists from './pages/MyLists';
import ListDetail from './pages/ListDetail';
import FollowedLists from './pages/FollowedLists';
import PublicLists from './pages/PublicLists';
import AuthorDetail from './pages/AuthorDetail';
import PublisherDetail from './pages/PublisherDetail';


export const PAGES = {
    "Home": Home,
    "Books": Books,
    "BookDetail": BookDetail,
    "Admin": Admin,
    "MyLists": MyLists,
    "ListDetail": ListDetail,
    "FollowedLists": FollowedLists,
    "PublicLists": PublicLists,
    "AuthorDetail": AuthorDetail,
    "PublisherDetail": PublisherDetail,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
};